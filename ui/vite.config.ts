import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    // Output to plugin resources directory so JUCE can load them
    outDir: '../plugin/resources/ui',
    emptyOutDir: true,
  },
  server: {
    // Dev server port — load this in JUCE during development
    port: 5173,
  },
})
