import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import * as federationModule from '@originjs/vite-plugin-federation'
import { federationCssCompat } from '../federation-css-compat.mjs'

const remote = (path) => `${path.replace(/\/$/, '')}/assets/remoteEntry.js`

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federationModule.default({
      name: 'customers',
      filename: 'remoteEntry.js',
      exposes: { './CustomersApp': './src/App.tsx' },
      remotes: {
        contracts: remote(process.env.VITE_CONTRACTS_REMOTE || '/contracts'),
        messages: remote(process.env.VITE_MESSAGES_REMOTE || '/messages'),
      },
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
        target: process.env.CUSTOMERS_HTTPS || process.env.CUSTOMERS_HTTP,
        changeOrigin: true,
      },
    },
  },
})
