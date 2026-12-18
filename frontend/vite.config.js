import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import * as federationModule from '@originjs/vite-plugin-federation';

const remote = (path) => `${path.replace(/\/$/, '')}/assets/remoteEntry.js`;

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federationModule.default({
      name: 'eon_host',
      remotes: {
        users: remote(process.env.VITE_USERS_REMOTE || '/users'),
        messages: remote(process.env.VITE_MESSAGES_REMOTE || '/messages'),
        contracts: remote(process.env.VITE_CONTRACTS_REMOTE || '/contracts'),
        consumption: remote(process.env.VITE_CONSUMPTION_REMOTE || '/consumption'),
        bills: remote(process.env.VITE_BILLS_REMOTE || '/bills'),
      },
      shared: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react', '@apollo/client', 'graphql'],
    }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom', '@emotion/react', '@chakra-ui/react', '@apollo/client', 'graphql'],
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
        rewrite: path => path.replace(/^\/users/, ''),
      },
      '/messages': {
        target: 'http://127.0.0.1:31982',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/messages/, ''),
      },
      '/contracts': {
        target: 'http://127.0.0.1:31983',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/contracts/, ''),
      },
      '/consumption': {
        target: 'http://127.0.0.1:31984',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/consumption/, ''),
      },
      '/bills': {
        target: 'http://127.0.0.1:31985',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/bills/, ''),
      },
    }
  },
  build: {
    target: 'esnext',
  },
});
