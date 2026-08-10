import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { svgSprite } from 'svg-sprite-kit/vite';

export default defineConfig(({ command }) => ({
  server: {
    host: true,
    port: Number(process.env.VITE_PORT) || 8080,
    hmr: true
  },
  preview: {
    port: Number(process.env.VITE_PORT) || 8080
  },
  plugins: [
    react(),
    svgSprite({
      iconsDirectory: './src/icons',
      spriteFilePath: './public/sprite.svg',
      typesFilePath: './src/@types/icons.ts',
      demoFilePath: command === 'serve' ? './src/icons.html' : undefined
    })
  ]
}));
