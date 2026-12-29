import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Serve the React entry in memory so the root standalone demo is the only HTML file in Git.
const entry = normalizePath(path.resolve(__dirname, 'index.html'))
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>PLUG | Event Discovery</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'plug-html',
      enforce: 'pre',
      resolveId(id) {
        if (id === entry) return entry
      },
      load(id) {
        if (id === entry) return html
      },
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = req.url?.split('?')[0]
          if (url !== '/' && url !== '/index.html') return next()
          try {
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(await server.transformIndexHtml('/', html))
          } catch (error) {
            next(error)
          }
        })
      },
    },
  ],
  optimizeDeps: { entries: ['src/main.tsx'], include: ['react', 'react-dom/client'] },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: false,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
})
