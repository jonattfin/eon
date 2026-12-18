import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import * as federationModule from '@originjs/vite-plugin-federation'
import { federationCssCompat } from '../federation-css-compat.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federationModule.default({
      name: 'messages',
      filename: 'remoteEntry.js',
      exposes: { './MessagesApp': './src/App.tsx' },
      shared: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react', '@apollo/client', 'graphql'],
    }),
    federationCssCompat(),
  ],
  resolve: {
    dedupe: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react', '@apollo/client', 'graphql'],
  },
  build: {
    cssCodeSplit: false,
    target: 'esnext',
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
