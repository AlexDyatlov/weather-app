import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  server: {
    host: true,
    port: Number(process.env.VITE_PORT) || 8080,
    hmr: true
  },
  preview: {
    port: Number(process.env.VITE_PORT) || 8080
  },
  plugins: [react()]
});
