import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = (env.VITE_DEV_PROXY_TARGET || 'http://localhost:5000').replace(/\/$/, '');
  const port = Number(env.VITE_PORT || 5173);

  return {
    plugins: [react()],
    server: {
      port,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/uploads': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/sitemap.xml': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/robots.txt': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
