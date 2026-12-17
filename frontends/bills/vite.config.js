import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import * as federationModule from '@originjs/vite-plugin-federation'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federationModule.default({
      name: 'bills',
      filename: 'remoteEntry.js',
      exposes: { './BillsApp': './src/App.tsx' },
      shared: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react'],
    }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react'],
  },
  server: {
    proxy: {
      '/graphql': {
        target: process.env.BILLS_HTTPS || process.env.BILLS_HTTP,
        changeOrigin: true,
      },
    },
  },
})
