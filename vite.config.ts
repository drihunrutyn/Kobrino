import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const pruneUnusedDist = () => ({
  name: 'prune-unused-dist',
  closeBundle() {
    for (const rel of ['dist/assets/aistudio', 'dist/fonts/src']) {
      const target = path.resolve(import.meta.dirname, rel);
      if (fs.existsSync(target)) {
        fs.rmSync(target, {recursive: true, force: true});
      }
    }
  },
});

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      pruneUnusedDist(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: null,
        manifest: {
          name: 'Код Арины — цифровая изба няни Пушкина',
          short_name: 'Код Арины',
          description: 'Цифровая среда музея «Домик няни А. С. Пушкина» в д. Кобрино.',
          start_url: './',
          scope: './',
          display: 'standalone',
          orientation: 'any',
          background_color: '#1B130C',
          theme_color: '#1B130C',
          lang: 'ru',
          icons: [
            {
              src: './icons/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: './icons/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,woff2,avif,webp,png,svg,webmanifest,jpg}'],
          globIgnores: ['assets/aistudio/**', 'fonts/src/**'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          navigateFallback: 'index.html',
        },
      }),
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
