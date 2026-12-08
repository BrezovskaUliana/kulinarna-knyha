import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Порт сервера беремо з кореневого .env; змінна PORT з оболонки має пріоритет.
// Без PORT — 7860, як і на сервері (server/src/config/env.js)
const rootDir = fileURLToPath(new URL('..', import.meta.url));
const formModules =
  /node_modules[\\/](zod|react-hook-form|@hookform)[\\/]|[\\/]shared[\\/]src[\\/]schemas[\\/]/;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '');
  const serverPort = Number(env.PORT || 7860);
  const serverUrl = `http://localhost:${serverPort}`;

  return {
    plugins: [react(), tailwindcss()],
    server: {
      // Клієнт слухає на порту сервера + 1000
      port: serverPort + 1000,
      strictPort: true,
      proxy: {
        '/api': serverUrl,
        '/uploads': serverUrl,
      },
    },
    build: {
      rolldownOptions: {
        output: {
          // Менше файлів — менше запитів на сторінку: кілька файлів замість десятка дрібних.
          // index (точка входу), shared (спільне для сторінок), forms (zod і форми — лише
          // сторінкам із формами)
          codeSplitting: {
            groups: [
              { name: 'index', tags: ['$initial'], priority: 3 },
              {
                name: 'shared',
                test: (id) => !formModules.test(id),
                minShareCount: 2,
                priority: 2,
              },
              { name: 'forms', test: formModules, minShareCount: 2, priority: 1 },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './vitest.setup.js',
    },
  };
});
