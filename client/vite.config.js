import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Порт сервера беремо з кореневого .env; змінна PORT з оболонки має пріоритет.
// Без PORT — 7860, як і на сервері (server/src/config/env.js)
const rootDir = fileURLToPath(new URL('..', import.meta.url));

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
    test: {
      environment: 'jsdom',
      setupFiles: './vitest.setup.js',
    },
  };
});
