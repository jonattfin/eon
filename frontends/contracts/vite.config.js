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
      name: 'contracts',
      filename: 'remoteEntry.js',
      exposes: { './ContractsApp': './src/App.tsx' },
      remotes: {
        bills: remote(process.env.VITE_BILLS_REMOTE || '/bills'),
        consumption: remote(process.env.VITE_CONSUMPTION_REMOTE || '/consumption'),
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
        target: process.env.CONTRACTS_HTTPS || process.env.CONTRACTS_HTTP,
        changeOrigin: true,
      },
    },
  },
})
