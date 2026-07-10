import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
      plugins: [
          react(),
          tailwindcss()
      ],
    assetsInclude: ['**/*.glb'],
    server: {
        // Any *.up.railway.app subdomain, so redeploys/renames keep working
        allowedHosts: ['.up.railway.app'],
    },
    preview: {
        allowedHosts: ['.up.railway.app'],
    },
})
