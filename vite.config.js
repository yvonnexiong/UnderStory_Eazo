import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  Object.assign(process.env, env)
  return {
    plugins: [
      react(),
      {
        name: 'api-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url?.startsWith('/api/')) {
              const url = req.url.split('?')[0]
              const modulePath = url.replace('/api/', './api/') + '.js'
              try {
                const mod = await server.ssrLoadModule(modulePath)
                await mod.default(req, res)
              } catch (e) {
                console.error('API error:', e)
                res.writeHead(500)
                res.end(JSON.stringify({ error: e.message }))
              }
              return
            }
            next()
          })
        },
      },
    ],
  }
})
