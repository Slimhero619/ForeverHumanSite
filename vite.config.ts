import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import creatorApplicationHandler from './api/creator-application.js'
import thoughtsHandler from './api/thoughts.js'
import youtubeHandler from './api/youtube.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Populate server-side env vars so local dev reuses the exact api/*.ts handlers
  // without duplicating validation, CORS, caching, or error-handling logic.
  for (const key of [
    'NOTION_TOKEN',
    'NOTION_DATABASE_ID',
    'NOTION_CREATOR_TOKEN',
    'NOTION_CREATOR_DATABASE_ID',
    'YOUTUBE_API_KEY',
    'YOUTUBE_CHANNEL_ID',
    'ALLOWED_ORIGIN',
  ]) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key]
    }
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'api-dev-middleware',
        configureServer(server) {
          server.middlewares.use('/api/creator-application', (req, res) => {
            void creatorApplicationHandler(req, res)
          })
          server.middlewares.use('/api/thoughts', (req, res) => {
            void thoughtsHandler(req, res)
          })
          server.middlewares.use('/api/youtube', (req, res) => {
            void youtubeHandler(req, res)
          })
        },
      },
    ],
  }
})
