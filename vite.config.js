import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy /api requests to our backend image generation server
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        // Image generation can take 30-60s — don't let the proxy kill it
        timeout: 120000,
        configure: (proxy) => {
          proxy.on('error', (err) => console.warn('[Proxy] Error:', err.message));
        },
      },
      '/workspace': {
        target: 'http://localhost:8787',
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('node_modules/@react-three')) {
            return 'three';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'framer';
          }
          if (id.includes('node_modules/maplibre-gl') || id.includes('node_modules/react-map-gl')) {
            return 'maplibre';
          }
        },
      },
    },
  },
})
