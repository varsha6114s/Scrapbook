/**
 * Artillery Load Test Processor
 * Custom functions for load testing
 */

export function randomString() {
  return Math.random().toString(36).substring(7);
}

export function beforeRequest(requestParams, context, ee, next) {
  // Add custom headers or modify request
  return next();
}

export function afterResponse(requestParams, response, context, ee, next) {
  // Validate response times
  if (response.timings && response.timings.phases) {
    const totalTime = response.timings.phases.total;
    
    // Log slow requests (>2s per requirements)
    if (totalTime > 2000) {
      console.warn(`Slow request: ${requestParams.url} took ${totalTime}ms`);
    }
  }
  
  return next();
}
