import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // Ensures Vite is accessible externally
    port: 5173,       // Ensure it matches your Kubernetes Service
    strictPort: true, // Ensures Vite does not switch ports
    allowedHosts: ['shroff.pptsglobal.com'] // Add allowed host
  }
})
