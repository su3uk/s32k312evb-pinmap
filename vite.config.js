import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BASE = '/s32k312evb-pinmap/'
const PDFJS = path.dirname(fileURLToPath(import.meta.resolve('pdfjs-dist/package.json')))
// 한글 등 글꼴 정보가 빠진 PDF도 글자를 읽을 수 있도록 pdf.js의 cmaps·기본 글꼴을 함께 배포
const ASSETS = ['cmaps', 'standard_fonts']

function pdfjsAssets() {
  let outDir = 'dist'
  return {
    name: 'pdfjs-assets',
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir)
    },
    configureServer(server) {
      server.middlewares.use(`${BASE}pdfjs/`, (req, res, next) => {
        const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '')
        const [dir] = rel.split('/')
        const file = path.join(PDFJS, rel)
        if (!ASSETS.includes(dir) || !file.startsWith(PDFJS) || !fs.existsSync(file)) return next()
        fs.createReadStream(file).pipe(res)
      })
    },
    closeBundle() {
      for (const dir of ASSETS) fs.cpSync(path.join(PDFJS, dir), path.join(outDir, 'pdfjs', dir), { recursive: true })
    },
  }
}

// GitHub Pages 주소(https://<아이디>.github.io/s32k312evb-pinmap/)에 맞춘 경로
export default defineConfig({
  plugins: [react(), pdfjsAssets()],
  base: BASE,
})
