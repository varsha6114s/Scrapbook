import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Bundle analyzer (only in build mode)
    process.env.ANALYZE && visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/contexts': path.resolve(__dirname, './src/contexts'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/services': path.resolve(__dirname, './src/services'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/utils': path.resolve(__dirname, './src/utils'),
    },
  },
  build: {
    // Target modern browsers for smaller bundle
    target: 'es2020',
    
    // Enable minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
    },
    
    // Code splitting configuration
    rollupOptions: {
      output: {
        // Manual chunks for better code splitting
        manualChunks: {
          // React core
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          
          // Canvas libraries (heavy dependencies)
          'canvas-vendor': ['konva', 'react-konva', 'use-image'],
          
          // Animation libraries
          'animation-vendor': ['framer-motion'],
          
          // State management and utilities
          'utils-vendor': ['zustand', 'axios', 'idb'],
          
          // UI components (can be lazy loaded)
          'ui-components': [
            './src/components/ui/Button.tsx',
            './src/components/ui/Modal.tsx',
            './src/components/ui/Input.tsx',
            './src/components/ui/GlassPanel.tsx',
          ],
        },
        
        // Optimize chunk file names
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    
    // Chunk size warnings
    chunkSizeWarningLimit: 500, // 500KB warning threshold
    
    // Enable source maps for production debugging (optional)
    sourcemap: false,
    
    // Optimize CSS
    cssCodeSplit: true,
    
    // Asset inlining threshold (smaller assets will be inlined as base64)
    assetsInlineLimit: 4096, // 4KB
  },
  
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'konva',
      'react-konva',
      'framer-motion',
      'zustand',
      'axios',
      'idb',
    ],
    exclude: ['@vite/client', '@vite/env'],
  },
  
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
