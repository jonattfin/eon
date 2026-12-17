import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import * as federationModule from '@originjs/vite-plugin-federation'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federationModule.default({
      name: 'messages',
      filename: 'remoteEntry.js',
      exposes: { './MessagesApp': './src/App.tsx' },
      shared: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react'],
    }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react'],
  },
  server: {
    proxy: {
      '/graphql': {
        target: process.env.MESSAGES_HTTPS || process.env.MESSAGES_HTTP,
        changeOrigin: true,
      },
    },
  },
})
