import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  // GitHub Pages serves this repo at /main-portfolio/ (the Dockerfile overrides this with --base=/)
  base: "/main-portfolio/",
})
