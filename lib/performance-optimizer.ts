/**
 * Performance Optimization System
 * Provides intelligent caching, connection pooling, and resource management
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccessed: number;
}

interface PerformanceMetrics {
  cacheHitRate: number;
  averageResponseTime: number;
  memoryUsage: number;
  activeConnections: number;
  requestsPerSecond: number;
}

class PerformanceOptimizer {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private connectionPool: Map<string, any> = new Map();
  private metrics: PerformanceMetrics = {
    cacheHitRate: 0,
    averageResponseTime: 0,
    memoryUsage: 0,
    activeConnections: 0,
    requestsPerSecond: 0
  };
  private requestCount = 0;
  private cacheHits = 0;
  private responseTimes: number[] = [];

  constructor() {
    this.startMetricsCollection();
    this.startCacheCleanup();
  }

  /**
   * Intelligent caching with LRU eviction
   */
  async getCached<T>(key: string, ttl: number = 60000): Promise<T | null> {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    const now = Date.now();
    
    // Check if expired
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Update access metrics
    entry.accessCount++;
    entry.lastAccessed = now;
    this.cacheHits++;
    
    return entry.data;
  }

  /**
   * Set cache entry with intelligent TTL
   */
  setCached<T>(key: string, data: T, ttl: number = 60000): void {
    const now = Date.now();
    
    this.cache.set(key, {
      data,
      timestamp: now,
      ttl,
      accessCount: 0,
      lastAccessed: now
    });

    // Implement LRU eviction if cache is too large
    if (this.cache.size > 1000) {
      this.evictLRU();
    }
  }

  /**
   * LRU cache eviction
   */
  private evictLRU(): void {
    let oldestKey = '';
    let oldestAccess = Date.now();

    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < oldestAccess) {
        oldestAccess = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  /**
   * Connection pooling for database operations
   */
  async getConnection(connectionString: string): Promise<any> {
    if (this.connectionPool.has(connectionString)) {
      const connection = this.connectionPool.get(connectionString);
      if (connection && !connection.closed) {
        return connection;
      }
    }

    // Create new connection (mock implementation)
    const connection = {
      id: `conn-${Date.now()}`,
      created: Date.now(),
      closed: false,
      queryCount: 0
    };

    this.connectionPool.set(connectionString, connection);
    this.metrics.activeConnections = this.connectionPool.size;
    
    return connection;
  }

  /**
   * Release connection back to pool
   */
  releaseConnection(connectionString: string): void {
    const connection = this.connectionPool.get(connectionString);
    if (connection) {
      connection.queryCount++;
      // In a real implementation, you'd return it to the pool
    }
  }

  /**
   * Performance monitoring wrapper
   */
  async measurePerformance<T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    const startTime = Date.now();
    this.requestCount++;

    try {
      const result = await operation();
      const duration = Date.now() - startTime;
      
      this.responseTimes.push(duration);
      if (this.responseTimes.length > 100) {
        this.responseTimes.shift();
      }

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.responseTimes.push(duration);
      throw error;
    }
  }

  /**
   * Batch operations for better performance
   */
  async batchOperations<T>(
    operations: (() => Promise<T>)[],
    batchSize: number = 10
  ): Promise<T[]> {
    const results: T[] = [];
    
    for (let i = 0; i < operations.length; i += batchSize) {
      const batch = operations.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(op => this.measurePerformance(op, 'batch-operation'))
      );
      results.push(...batchResults);
    }
    
    return results;
  }

  /**
   * Intelligent prefetching
   */
  async prefetchData<T>(
    keys: string[],
    fetcher: (key: string) => Promise<T>,
    ttl: number = 300000 // 5 minutes
  ): Promise<void> {
    const prefetchPromises = keys.map(async (key) => {
      try {
        const data = await fetcher(key);
        this.setCached(key, data, ttl);
      } catch (error) {
        console.warn(`Prefetch failed for key: ${key}`, error);
      }
    });

    await Promise.allSettled(prefetchPromises);
  }

  /**
   * Get performance metrics
   */
  getMetrics(): PerformanceMetrics {
    const totalRequests = this.requestCount;
    const cacheHitRate = totalRequests > 0 ? (this.cacheHits / totalRequests) * 100 : 0;
    const averageResponseTime = this.responseTimes.length > 0 
      ? this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length 
      : 0;

    return {
      ...this.metrics,
      cacheHitRate,
      averageResponseTime
    };
  }

  /**
   * Start metrics collection
   */
  private startMetricsCollection(): void {
    setInterval(() => {
      if (typeof performance !== 'undefined' && (performance as any).memory) {
        const memory = (performance as any).memory;
        this.metrics.memoryUsage = Math.round(memory.usedJSHeapSize / 1024 / 1024);
      }
    }, 5000);
  }

  /**
   * Start cache cleanup
   */
  private startCacheCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      const keysToDelete: string[] = [];

      for (const [key, entry] of this.cache.entries()) {
        if (now - entry.timestamp > entry.ttl) {
          keysToDelete.push(key);
        }
      }

      keysToDelete.forEach(key => this.cache.delete(key));
    }, 60000); // Clean up every minute
  }

  /**
   * Clear all caches
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      size: this.cache.size,
      hitRate: this.getMetrics().cacheHitRate,
      entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
        key,
        age: Date.now() - entry.timestamp,
        accessCount: entry.accessCount,
        lastAccessed: entry.lastAccessed
      }))
    };
  }
}

// Export singleton instance
export const performanceOptimizer = new PerformanceOptimizer();
