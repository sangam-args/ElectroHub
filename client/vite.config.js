import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // API requests proxy
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Image requests proxy (YEH NAYA HAI)
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});