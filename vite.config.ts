import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { content } from './src/content.ts'
import { discoveryFiles, renderHead } from './src/metadata.ts'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'portfolio-content',
      configureServer(server) {
        for (const file of discoveryFiles(content)) {
          server.middlewares.use('/' + file.path, (_request, response) => {
            response.setHeader('Content-Type', file.type + '; charset=utf-8')
            response.end(file.body)
          })
        }
      },
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replace('<!--portfolio-head-->', () => renderHead(content)),
      },
    },
  ],
  build: { copyPublicDir: true },
  preview: { host: '127.0.0.1' },
})
