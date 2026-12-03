import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Las librerías cambian poco: en archivos aparte no se vuelven a descargar
        // cada vez que se publica una versión.
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage', 'firebase/analytics'],
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
