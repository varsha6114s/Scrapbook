# Backend Caching Strategy

This document describes the caching implementation in the AI Scrapbook Builder backend.

## Overview

The backend uses Redis for caching to improve performance and reduce load on external services (OpenAI API, database). Multiple caching strategies are employed based on the type of data and access patterns.

## Cache Layers

### 1. AI Service Caching

#### Layout Generation Cache
- **Key Pattern**: `ai:layout:{hash}:{style}`
- **TTL**: 24 hours (86400 seconds)
- **Purpose**: Cache AI-generated layouts to avoid redundant API calls
- **Invalidation**: Time-based (TTL)

```typescript
// Example
const cacheKey = `ai:layout:abc123:polaroid`;
await cacheService.set(cacheKey, layouts, 86400);
```

**Benefits:**
- Reduces OpenAI API costs
- Faster response times for repeated requests
- Consistent results for same image sets

#### Caption Generation Cache
- **Key Pattern**: `ai:caption:{imageHash}:{tone}`
- **TTL**: 24 hours (86400 seconds)
- **Purpose**: Semantic caching for image captions
- **Invalidation**: Time-based (TTL)

```typescript
// Example
const cacheKey = `ai:caption:def456:cute`;
await cacheService.set(cacheKey, captions, 86400);
```

**Benefits:**
- Reduces API calls for same image/tone combinations
- Instant responses for cached captions
- Lower costs

#### Sticker Generation Cache
- **Key Pattern**: `ai:sticker:{theme}:{count}`
- **TTL**: 24 hours (86400 seconds)
- **Purpose**: Cache generated stickers by theme
- **Invalidation**: Time-based (TTL)

```typescript
// Example
const cacheKey = `ai:sticker:nature:6`;
await cacheService.set(cacheKey, stickers, 86400);
```

**Benefits:**
- Expensive DALL-E API calls avoided
- Consistent sticker sets for same theme
- Faster generation times

### 2. Project List Caching

- **Key Pattern**: `projects:list:{userId}:{limit}:{offset}`
- **TTL**: 5 minutes (300 seconds)
- **Purpose**: Cache project list queries
- **Invalidation**: On project create/update/delete

```typescript
// Example
const cacheKey = `projects:list:user123:20:0`;
await cacheService.set(cacheKey, projectList, 300);
```

**Benefits:**
- Reduces database load
- Faster archive page loading
- Better user experience

**Cache Invalidation:**
```typescript
// Invalidate on mutations
await cacheService.deletePattern(`projects:list:${userId}:*`);
```

### 3. HTTP Response Caching (ETags)

- **Implementation**: ETag middleware
- **Purpose**: Enable client-side caching
- **Mechanism**: 304 Not Modified responses

```typescript
// Middleware automatically handles ETags
app.use(etagMiddleware);
```

**Benefits:**
- Reduces bandwidth usage
- Faster page loads
- Lower server load

## Cache Configuration

### Redis Connection

```typescript
// config/redis.config.ts
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 50, 500),
  },
});
```

### Cache Service API

```typescript
// Get from cache
const value = await cacheService.get<T>(key);

// Set in cache with TTL
await cacheService.set(key, value, ttl);

// Delete from cache
await cacheService.delete(key);

// Delete pattern
await cacheService.deletePattern('pattern:*');

// Check existence
const exists = await cacheService.exists(key);
```

## Cache Warming

For frequently accessed data, consider warming the cache on application startup:

```typescript
// Example: Pre-cache popular sticker themes
async function warmStickerCache() {
  const themes = ['nature', 'emoji', 'kawaii'];
  for (const theme of themes) {
    await aiService.generateStickers(theme, 6);
  }
}
```

## Monitoring

### Cache Hit Rate

Track cache effectiveness:

```typescript
// Increment counters
await cacheService.increment('cache:hits');
await cacheService.increment('cache:misses');

// Calculate hit rate
const hits = await cacheService.get('cache:hits');
const misses = await cacheService.get('cache:misses');
const hitRate = hits / (hits + misses);
```

### Cache Statistics

```typescript
const stats = await cacheService.getStats();
console.log('Cache size:', stats.dbSize);
```

## Best Practices

### 1. Cache Key Naming

Use consistent, hierarchical naming:
- `{service}:{resource}:{identifier}:{variant}`
- Example: `ai:layout:abc123:polaroid`

### 2. TTL Selection

Choose appropriate TTLs based on data volatility:
- **Static data**: 24 hours or more
- **Semi-static data**: 5-60 minutes
- **Dynamic data**: 1-5 minutes
- **Real-time data**: Don't cache

### 3. Cache Invalidation

Invalidate proactively on mutations:
```typescript
// After updating a project
await cacheService.deletePattern(`projects:list:${userId}:*`);
```

### 4. Graceful Degradation

Always handle cache failures gracefully:
```typescript
const cached = await cacheService.get(key);
if (cached) {
  return cached;
}
// Fallback to database/API
const fresh = await fetchFromSource();
await cacheService.set(key, fresh, ttl);
return fresh;
```

### 5. Cache Stampede Prevention

Use locking for expensive operations:
```typescript
const lockKey = `lock:${cacheKey}`;
const locked = await cacheService.set(lockKey, '1', 10, 'NX');

if (locked) {
  try {
    const result = await expensiveOperation();
    await cacheService.set(cacheKey, result, ttl);
    return result;
  } finally {
    await cacheService.delete(lockKey);
  }
} else {
  // Wait and retry
  await sleep(100);
  return await getWithCache(key);
}
```

## Performance Metrics

### Target Metrics

| Metric | Target | Current |
|--------|--------|---------|
| Cache Hit Rate | > 80% | TBD |
| Average Response Time (cached) | < 50ms | TBD |
| Average Response Time (uncached) | < 500ms | TBD |
| Redis Memory Usage | < 1GB | TBD |

### Monitoring Commands

```bash
# Check Redis memory usage
redis-cli INFO memory

# Check cache keys
redis-cli KEYS "ai:*"

# Monitor cache operations
redis-cli MONITOR

# Get cache statistics
redis-cli INFO stats
```

## Troubleshooting

### High Memory Usage

1. Check key count: `redis-cli DBSIZE`
2. Identify large keys: `redis-cli --bigkeys`
3. Review TTLs: Ensure all keys have expiration
4. Consider eviction policy: `maxmemory-policy allkeys-lru`

### Low Hit Rate

1. Check if cache is being populated
2. Verify TTLs aren't too short
3. Review invalidation logic
4. Check for cache key mismatches

### Cache Stampede

1. Implement locking mechanism
2. Use probabilistic early expiration
3. Consider background refresh

## Future Improvements

1. **Distributed Caching**: Use Redis Cluster for horizontal scaling
2. **Cache Warming**: Pre-populate cache on deployment
3. **Intelligent Prefetching**: Predict and cache likely requests
4. **Cache Analytics**: Track hit rates and optimize TTLs
5. **Multi-tier Caching**: Add in-memory cache layer (LRU)

## Resources

- [Redis Best Practices](https://redis.io/docs/manual/patterns/)
- [Caching Strategies](https://aws.amazon.com/caching/best-practices/)
- [HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching)
