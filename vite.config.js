import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createGenerateHandler } from './api/generate.js';

function studioSparkLocalApiPlugin() {
  return {
    name: 'studiospark-local-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      const generateHandler = createGenerateHandler({
        apiKey: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
        model: env.GEMINI_MODEL || process.env.GEMINI_MODEL,
        timeoutMs: env.GEMINI_TIMEOUT_MS || process.env.GEMINI_TIMEOUT_MS,
      });

      server.middlewares.use('/api/generate', (req, res, next) => {
        if (!req.url || req.url === '/' || req.url.startsWith('?')) {
          Promise.resolve(generateHandler(req, res)).catch(next);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), studioSparkLocalApiPlugin()],
});
