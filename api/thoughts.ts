/// <reference types="node" />
import { Client } from '@notionhq/client'
import type { IncomingMessage, ServerResponse } from 'node:http'

function setCorsHeaders(req: IncomingMessage, res: ServerResponse) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN
  if (allowedOrigin && req.headers.origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function joinPlainText(segments: unknown): string {
  if (!Array.isArray(segments)) return ''
  return segments
    .map((segment) => {
      if (typeof segment === 'object' && segment !== null && 'plain_text' in segment) {
        return typeof (segment as { plain_text?: unknown }).plain_text === 'string'
          ? (segment as { plain_text: string }).plain_text
          : ''
      }
      return ''
    })
    .join('')
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  setCorsHeaders(req, res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json', Allow: 'GET, OPTIONS' })
    res.end(JSON.stringify({ error: 'Method Not Allowed' }))
    return
  }

  const token = process.env.NOTION_TOKEN
  const databaseId = process.env.NOTION_DATABASE_ID

  if (!token || !databaseId) {
    console.error('[Thoughts API] Notion environment variables missing.')
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Thoughts are temporarily unavailable.' }))
    return
  }

  try {
    const notion = new Client({ auth: token })
    const response = await notion.dataSources.query({
      data_source_id: databaseId,
      filter: {
        property: 'Status',
        select: {
          equals: 'Published',
        },
      },
      sorts: [
        {
          property: 'Date',
          direction: 'descending',
        },
      ],
    })

    const getPropertyValue = (properties: Record<string, any>, name: string) => {
      const key = Object.keys(properties).find((k) => k.toLowerCase() === name.toLowerCase())
      return key ? properties[key] : null
    }

    const thoughts = response.results.map((page: any) => {
      const props = page.properties || {}

      const titleProp = getPropertyValue(props, 'title')
      const title = joinPlainText(titleProp?.title) || joinPlainText(titleProp?.rich_text)

      const dateProp = getPropertyValue(props, 'date')
      const date = dateProp?.date?.start || ''

      const catProp = getPropertyValue(props, 'category')
      const category = catProp?.select?.name || joinPlainText(catProp?.rich_text)

      const slugProp = getPropertyValue(props, 'slug')
      const slug = joinPlainText(slugProp?.rich_text) || joinPlainText(slugProp?.title)

      const excerptProp = getPropertyValue(props, 'excerpt')
      const excerpt = joinPlainText(excerptProp?.rich_text)

      const featProp = getPropertyValue(props, 'featured')
      const featured = Boolean(featProp?.checkbox)

      return {
        id: page.id,
        title,
        date,
        category,
        slug,
        excerpt,
        featured,
      }
    })

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    })
    res.end(JSON.stringify(thoughts))
  } catch (error: unknown) {
    console.error('[Thoughts API Error]', error instanceof Error ? error.message : String(error))
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Failed to load thoughts.' }))
  }
}
