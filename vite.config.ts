import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  // Served from https://rideq.github.io/PDF-25/ via `npm run build:pages`.
  base: mode === 'gh-pages' ? '/PDF-25/' : '/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
}));
