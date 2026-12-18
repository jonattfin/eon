import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import * as federationModule from '@originjs/vite-plugin-federation'
import { federationCssCompat } from '../federation-css-compat.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federationModule.default({
      name: 'users',
      filename: 'remoteEntry.js',
      exposes: { './UsersApp': './src/App.tsx' },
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
        target: process.env.USERS_HTTPS || process.env.USERS_HTTP,
        changeOrigin: true,
      },
    },
  },
})
