import { fileURLToPath, URL } from 'node:url'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

const uploadRoot = resolve('C:/SSAFY/uploads')

const contentTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
}

const localUploadsPlugin = () => ({
  name: 'local-uploads',
  configureServer(server) {
    server.middlewares.use('/uploads', (req, res, next) => {
      const requestPath = decodeURIComponent((req.url || '').split('?')[0])
      const filePath = resolve(uploadRoot, requestPath.replace(/^\/+/, ''))

      if (!filePath.startsWith(uploadRoot) || !existsSync(filePath)) {
        next()
        return
      }

      const stat = statSync(filePath)

      if (!stat.isFile()) {
        next()
        return
      }

      res.setHeader('Content-Type', contentTypes[extname(filePath).toLowerCase()] || 'application/octet-stream')
      createReadStream(filePath).pipe(res)
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    localUploadsPlugin(),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
