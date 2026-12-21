/// <reference types="node" />
import { Client } from '@notionhq/client'
import type { IncomingMessage, ServerResponse } from 'node:http'

const MAX_BODY_BYTES = 50_000
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Valid Notion Option Sets
const VALID_STAGES = new Set([
  'Planning to start',
  'Recently started',
  'Creating consistently',
  'Active community',
  'Rebuilding or growing',
])

const VALID_HELP = new Set([
  'Creator mindset',
  'Accountability & consistency',
  'Content direction',
  'Streaming workflow',
  'Discord setup',
  'Community structure',
  'Bots & commands',
  'Automation',
  'Technical setup',
  'Growth strategy',
  'Not sure yet',
])

const VALID_SERVICES = new Set([
  'Creator Launch',
  'Creator Build',
  'Creator Partner',
  'Not sure yet',
])

const VALID_ENTRY_POINTS = new Set([
  'Creator Launch',
  'Creator Build',
  'Creator Partner',
  'General Creator Application',
])

const VALID_PLATFORMS = new Set([
  'Twitch',
  'YouTube',
  'TikTok',
  'Instagram',
  'Discord Community',
  'Other',
  'Not creating yet',
])

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function isValidHttpUrl(value: string): boolean {
  if (value.length > 2048) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function setCorsHeaders(req: IncomingMessage, res: ServerResponse) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN
  if (allowedOrigin && req.headers.origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

// Helper to parse JSON body from incoming HTTP request stream with byte limit
async function getRequestBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  if ('body' in req && typeof (req as { body?: unknown }).body === 'object' && (req as { body?: unknown }).body !== null) {
    return (req as { body: Record<string, unknown> }).body
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let totalBytes = 0
    let finished = false

    req.on('data', (chunk: Buffer | string) => {
      if (finished) return
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      totalBytes += buf.length
      if (totalBytes > MAX_BODY_BYTES) {
        finished = true
        req.destroy()
        reject(new HttpError(413, 'Payload too large.'))
        return
      }
      chunks.push(buf)
    })

    req.on('end', () => {
      if (finished) return
      finished = true
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        const parsed = raw ? JSON.parse(raw) : {}
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          reject(new HttpError(400, 'Invalid JSON payload.'))
          return
        }
        resolve(parsed as Record<string, unknown>)
      } catch {
        reject(new HttpError(400, 'Invalid JSON payload.'))
      }
    })

    req.on('error', (err) => {
      if (finished) return
      finished = true
      reject(err)
    })
  })
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  setCorsHeaders(req, res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json', Allow: 'POST, OPTIONS' })
    res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }))
    return
  }

  try {
    const data = await getRequestBody(req)

    // Honeypot Protection: If 'website' field is populated, return generic 200 without writing to Notion
    if (typeof data.website === 'string' && data.website.trim() !== '') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: true }))
      return
    }

    // Server-Side Field Validation
    const fullName = typeof data.fullName === 'string' ? data.fullName.trim() : ''
    const email = typeof data.email === 'string' ? data.email.trim() : ''
    const creatorName = typeof data.creatorName === 'string' ? data.creatorName.trim() : ''
    const profileLink = typeof data.profileLink === 'string' ? data.profileLink.trim() : ''
    const creatorStage = typeof data.creatorStage === 'string' ? data.creatorStage.trim() : ''
    const goal = typeof data.goal === 'string' ? data.goal.trim() : ''
    const blockers = typeof data.blockers === 'string' ? data.blockers.trim() : ''
    const serviceInterest = typeof data.serviceInterest === 'string' ? data.serviceInterest.trim() : ''
    const entryPoint = typeof data.entryPoint === 'string' ? data.entryPoint.trim() : ''

    const rawPlatforms = Array.isArray(data.platforms) ? data.platforms : []
    const rawHelpNeeded = Array.isArray(data.helpNeeded) ? data.helpNeeded : []

    const isStringsOnly = (arr: unknown[]): arr is string[] => arr.every((item) => typeof item === 'string')
    if (!isStringsOnly(rawPlatforms) || !isStringsOnly(rawHelpNeeded)) {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: false, error: 'Invalid application data.' }))
      return
    }

    const platforms = Array.from(new Set(rawPlatforms))
    const helpNeeded = Array.from(new Set(rawHelpNeeded))

    const isEmailValid = email.length > 3 && email.length < 254 && EMAIL_REGEX.test(email)
    const isNameValid = fullName.length > 0 && fullName.length <= 100
    const isCreatorNameValid = creatorName.length <= 100
    const isProfileLinkValid = profileLink === '' || isValidHttpUrl(profileLink)
    const isStageValid = VALID_STAGES.has(creatorStage)
    const isServiceValid = VALID_SERVICES.has(serviceInterest)
    const isEntryPointValid = VALID_ENTRY_POINTS.has(entryPoint)
    const isGoalValid = goal.length > 0 && goal.length <= 2000
    const isBlockersValid = blockers.length <= 2000
    const isHelpValid = helpNeeded.length > 0 && helpNeeded.length <= VALID_HELP.size && helpNeeded.every((item) => VALID_HELP.has(item))
    const isPlatformsValid = platforms.length <= VALID_PLATFORMS.size && platforms.every((item) => VALID_PLATFORMS.has(item))

    if (
      !isNameValid ||
      !isEmailValid ||
      !isCreatorNameValid ||
      !isProfileLinkValid ||
      !isStageValid ||
      !isServiceValid ||
      !isEntryPointValid ||
      !isGoalValid ||
      !isBlockersValid ||
      !isHelpValid ||
      !isPlatformsValid
    ) {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: false, error: 'Invalid application data.' }))
      return
    }

    // Credentials Check
    const token = process.env.NOTION_CREATOR_TOKEN
    const databaseId = process.env.NOTION_CREATOR_DATABASE_ID

    if (!token || !databaseId) {
      console.error('[Creator Application API] Notion environment variables missing.')
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: false, error: 'Service error. Please try again later.' }))
      return
    }

    const notion = new Client({ auth: token })

    await notion.pages.create({
      parent: { type: 'data_source_id', data_source_id: databaseId },
      properties: {
        Status: { select: { name: 'New' } },
        'Full Name': { title: [{ text: { content: fullName } }] },
        Email: { email },
        'Creator Name': { rich_text: [{ text: { content: creatorName } }] },
        Platforms: { multi_select: platforms.map((p) => ({ name: p })) },
        'Profile Link': profileLink ? { url: profileLink } : { url: null },
        'Creator Stage': { select: { name: creatorStage } },
        'Help Needed': { multi_select: helpNeeded.map((h) => ({ name: h })) },
        '3–6 Month Goal': { rich_text: [{ text: { content: goal } }] },
        'Current Blockers': { rich_text: [{ text: { content: blockers } }] },
        'Service Interest': { select: { name: serviceInterest } },
        'Entry Point': { select: { name: entryPoint } },
      },
    })

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ success: true }))
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      res.writeHead(err.status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: false, error: err.message }))
      return
    }
    const e = err as { code?: string; message?: string; status?: number; statusCode?: number }
    console.error('[Creator Application API Error]', {
      code: e.code || 'UNKNOWN',
      message: e.message || String(err),
      status: e.status || e.statusCode || undefined,
    })
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ success: false, error: 'Failed to process application.' }))
  }
}
