import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],
  resolve: {
    dedupe: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react'],
  },
  server: {
    fs: {
      allow: ['..'],
    },
    proxy: {
      '/graphql': {
        target: process.env.GATEWAY_HTTPS || process.env.GATEWAY_HTTP,
        changeOrigin: true,
      },
      // Proxy API calls to the app service
      '/api': {
        target: process.env.SERVER_HTTPS || process.env.SERVER_HTTP,
        changeOrigin: true
      },
      '/users': {
        target: 'http://127.0.0.1:31981',
        changeOrigin: true,
      },
      '/messages': {
        target: 'http://127.0.0.1:31982',
        changeOrigin: true,
      },
      '/contracts': {
        target: 'http://127.0.0.1:31983',
        changeOrigin: true,
      },
      '/consumption': {
        target: 'http://127.0.0.1:31984',
        changeOrigin: true,
      },
      '/bills': {
        target: 'http://127.0.0.1:31985',
        changeOrigin: true,
      },
    }
  }
});
