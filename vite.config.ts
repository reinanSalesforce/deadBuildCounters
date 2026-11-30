import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Caminhos relativos: o build funciona em qualquer pasta (ex.: GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
});
