import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages 주소(https://<아이디>.github.io/s32k312evb-pinmap/)에 맞춘 경로
export default defineConfig({
  plugins: [react()],
  base: '/s32k312evb-pinmap/',
})
