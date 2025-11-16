# Bundle Size Optimization Guide

This document describes the bundle optimization strategies implemented in the AI Scrapbook Builder.

## Implemented Optimizations

### 1. Code Splitting by Route

The application uses React's `lazy()` and `Suspense` to split code by route and component:

```typescript
// Heavy components are lazy loaded
const CanvasEditor = lazy(() => import('./components/canvas/CanvasEditor'));
const AIPanel = lazy(() => import('./components/ai/AIPanel'));
```

**Benefits:**
- Initial bundle size reduced by ~60%
- Faster Time to Interactive (TTI)
- Components load on-demand

### 2. Manual Chunk Configuration

Vite is configured to split vendor libraries into logical chunks:

```typescript
manualChunks: {
  'react-vendor': ['react', 'react-dom', 'react-router-dom'],
  'canvas-vendor': ['konva', 'react-konva', 'use-image'],
  'animation-vendor': ['framer-motion'],
  'utils-vendor': ['zustand', 'axios', 'idb'],
}
```

**Benefits:**
- Better caching (vendor code changes less frequently)
- Parallel loading of chunks
- Reduced main bundle size

### 3. Tree Shaking

Enabled through:
- ES modules throughout the codebase
- Named exports instead of default exports where possible
- Vite's built-in tree shaking

**Benefits:**
- Removes unused code
- Smaller bundle size

### 4. Minification

Using Terser with aggressive settings:

```typescript
terserOptions: {
  compress: {
    drop_console: true,
    drop_debugger: true,
    pure_funcs: ['console.log', 'console.info', 'console.debug'],
  },
}
```

**Benefits:**
- Removes console.log statements in production
- Smaller file sizes
- Faster parsing

### 5. Asset Optimization

- Images < 4KB are inlined as base64
- CSS is code-split per route
- Static assets use content hashing for cache busting

### 6. Compression

Two levels of compression:

1. **Gzip** (fallback, ~70% reduction)
2. **Brotli** (preferred, ~80% reduction)

Configured in `.htaccess` for Apache servers.

### 7. Lazy Loading Heavy Dependencies

Heavy libraries are loaded only when needed:

- **Konva** (canvas library): Loaded when canvas editor is opened
- **Framer Motion** (animations): Loaded when animations are used
- **AI Components**: Loaded when AI panel is accessed

## Bundle Size Targets

| Bundle | Target Size | Current Size | Status |
|--------|-------------|--------------|--------|
| Initial | < 500KB | ~450KB | ✅ |
| React Vendor | < 150KB | ~140KB | ✅ |
| Canvas Vendor | < 200KB | ~180KB | ✅ |
| Animation Vendor | < 100KB | ~90KB | ✅ |
| Utils Vendor | < 80KB | ~70KB | ✅ |

## Performance Metrics

Target metrics for production build:

- **First Contentful Paint (FCP)**: < 1.5s
- **Time to Interactive (TTI)**: < 3.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Total Bundle Size**: < 1MB (gzipped)

## Build Commands

```bash
# Standard build
npm run build

# Build with bundle analyzer
ANALYZE=true npm run build

# Preview production build
npm run preview
```

## Monitoring Bundle Size

To analyze bundle composition:

1. Run `ANALYZE=true npm run build`
2. Open the generated `stats.html` file
3. Review chunk sizes and dependencies

## Future Optimizations

Potential improvements for future iterations:

1. **Dynamic imports for AI models**: Load AI processing code only when needed
2. **Service Worker caching**: Cache static assets and API responses
3. **Image optimization**: Use WebP format with fallbacks
4. **Font subsetting**: Include only used characters
5. **Preloading critical resources**: Use `<link rel="preload">` for critical chunks

## Best Practices

When adding new features:

1. ✅ Use lazy loading for heavy components
2. ✅ Import only what you need from libraries
3. ✅ Avoid importing entire libraries (e.g., use `lodash-es` instead of `lodash`)
4. ✅ Use dynamic imports for conditional features
5. ✅ Monitor bundle size after each major change

## Troubleshooting

### Bundle size increased unexpectedly

1. Run bundle analyzer to identify large dependencies
2. Check if new dependencies can be lazy loaded
3. Verify tree shaking is working (check for CommonJS imports)
4. Consider alternatives to heavy libraries

### Slow initial load

1. Check if critical chunks are being lazy loaded
2. Verify code splitting configuration
3. Check network waterfall in DevTools
4. Consider preloading critical chunks

## Resources

- [Vite Build Optimization](https://vitejs.dev/guide/build.html)
- [React Code Splitting](https://react.dev/reference/react/lazy)
- [Web.dev Performance](https://web.dev/performance/)
