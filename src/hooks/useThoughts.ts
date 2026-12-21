import { useState, useEffect, useCallback } from 'react'
import type { Thought } from '../types/content'

export function useThoughts() {
  const [thoughts, setThoughts] = useState<Thought[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setLoading(true)
    setError(null)
    setAttempt((n) => n + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 8000)

    async function fetchThoughts() {
      try {
        const res = await fetch('/api/thoughts', { signal: controller.signal })
        const contentType = res.headers.get('content-type') || ''

        if (!res.ok) {
          throw new Error('Unable to load thoughts right now. Please try again shortly.')
        }

        if (!contentType.includes('application/json')) {
          throw new Error('Unexpected response while loading thoughts.')
        }

        const data: unknown = await res.json()
        if (!Array.isArray(data)) {
          throw new Error('Unexpected response format while loading thoughts.')
        }

        if (!controller.signal.aborted) {
          setThoughts(data as Thought[])
          setError(null)
        }
      } catch (err: unknown) {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to load thoughts right now.'
        setError(message)
      } finally {
        window.clearTimeout(timeoutId)
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void fetchThoughts()

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [attempt])

  return { thoughts, loading, error, retry }
}
