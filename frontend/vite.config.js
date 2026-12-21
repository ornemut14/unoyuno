import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  // Rutas absolutas para los assets: con './' un enlace directo como
  // /producto/nombre-5 resolvía el JS en /producto/assets/... y la app no cargaba.
  base: '/',
  plugins: [svgr(), react()],
  server: { port: 5173 },
});
