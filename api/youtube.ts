/// <reference types="node" />
import type { IncomingMessage, ServerResponse } from 'node:http'

// In-memory cache for YouTube responses on warm serverless instances.
const YOUTUBE_CACHE_TTL_MS = 30 * 60 * 1000 // 30 minutes
const FETCH_TIMEOUT_MS = 8_000
let youtubeCache: { data: string; timestamp: number } | null = null

function setCorsHeaders(req: IncomingMessage, res: ServerResponse) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN
  if (allowedOrigin && req.headers.origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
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

  const youtubeApiKey = process.env.YOUTUBE_API_KEY
  const youtubeChannelId = process.env.YOUTUBE_CHANNEL_ID

  if (!youtubeApiKey || !youtubeChannelId) {
    console.error('[YouTube API] YouTube environment variables missing.')
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Episodes are temporarily unavailable.' }))
    return
  }

  // Return cached data if still fresh
  if (youtubeCache && Date.now() - youtubeCache.timestamp < YOUTUBE_CACHE_TTL_MS) {
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
      'X-Cache': 'HIT',
    })
    res.end(youtubeCache.data)
    return
  }

  try {
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search')
    searchUrl.searchParams.set('key', youtubeApiKey)
    searchUrl.searchParams.set('channelId', youtubeChannelId)
    searchUrl.searchParams.set('part', 'snippet')
    searchUrl.searchParams.set('order', 'date')
    searchUrl.searchParams.set('maxResults', '7')
    searchUrl.searchParams.set('type', 'video')

    const searchRes = await fetch(searchUrl.toString(), {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    if (!searchRes.ok) {
      throw new Error(`YouTube search API returned ${searchRes.status}`)
    }
    const searchData: any = await searchRes.json()
    const items = (searchData.items || []).filter((item: any) => Boolean(item?.id?.videoId))

    if (items.length === 0) {
      throw new Error('No videos found on the channel.')
    }

    const videoIds = items.map((item: any) => item.id.videoId).join(',')

    const videosUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
    videosUrl.searchParams.set('key', youtubeApiKey)
    videosUrl.searchParams.set('id', videoIds)
    videosUrl.searchParams.set('part', 'contentDetails,snippet')

    const videosRes = await fetch(videosUrl.toString(), {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    if (!videosRes.ok) {
      throw new Error(`YouTube videos API returned ${videosRes.status}`)
    }
    const videosData: any = await videosRes.json()

    const durationMap: Record<string, string> = {}
    for (const video of videosData.items || []) {
      if (video?.id) {
        durationMap[video.id] = formatIsoDuration(video.contentDetails?.duration || '')
      }
    }

    const episodes = items.map((item: any, index: number) => {
      const videoId = item.id.videoId
      const snippet = item.snippet || {}
      const thumbnail =
        snippet.thumbnails?.maxres?.url ||
        snippet.thumbnails?.high?.url ||
        snippet.thumbnails?.medium?.url ||
        snippet.thumbnails?.default?.url ||
        ''

      return {
        id: index + 1,
        number: `EP ${String(items.length - index).padStart(3, '0')}`,
        title: snippet.title || '',
        description: snippet.description?.split('\n')[0] || '',
        thumbnail,
        youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
        spotifyUrl: '#',
        applePodcastsUrl: '#',
        duration: durationMap[videoId] || '',
      }
    })

    const json = JSON.stringify(episodes)
    youtubeCache = { data: json, timestamp: Date.now() }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
      'X-Cache': 'MISS',
    })
    res.end(json)
  } catch (err: unknown) {
    console.error('[YouTube API Error]', err instanceof Error ? err.message : String(err))
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Failed to fetch episodes.' }))
  }
}

/**
 * Converts an ISO 8601 duration (e.g. "PT1H2M30S", "PT45M12S") into a
 * human-readable string like "1:02:30" or "45:12".
 */
function formatIsoDuration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return ''

  const hours = parseInt(match[1] || '0', 10)
  const minutes = parseInt(match[2] || '0', 10)
  const seconds = parseInt(match[3] || '0', 10)

  const pad = (n: number) => String(n).padStart(2, '0')

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`
  }
  return `${minutes}:${pad(seconds)}`
}
