import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// El backend (Express) corre en el puerto 3000 y no tiene CORS habilitado.
// En desarrollo el proxy reenvía /api al backend, así el navegador solo habla con Vite.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
