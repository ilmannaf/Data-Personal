import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 760,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three-stdlib/')) return 'three-addons'
          if (id.includes('/node_modules/@react-three/drei/')) return 'drei'
          if (id.includes('/node_modules/@react-three/fiber/')) return 'r3f'
          if (id.includes('/node_modules/three/')) return 'three-core'
        },
      },
    },
  },
  server: { host: '0.0.0.0' },
  test: {
    environment: 'jsdom',
    restoreMocks: true,
    clearMocks: true,
  },
})
