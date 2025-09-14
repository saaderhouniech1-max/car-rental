"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'

// Performance monitoring hook
export function usePerformanceMonitor() {
  const [metrics, setMetrics] = useState({
    fps: 60,
    renderTime: 16.7,
    memoryUsage: 0,
    triangles: 0,
    drawCalls: 0,
    cpuUsage: 0,
    gpuUsage: 0
  })

  const frameCountRef = useRef(0)
  const lastTimeRef = useRef(performance.now())
  const memoryInfoRef = useRef<any>(null)

  useEffect(() => {
    let animationFrameId: number

    const updateMetrics = () => {
      frameCountRef.current++
      const now = performance.now()
      const elapsed = now - lastTimeRef.current

      if (elapsed >= 1000) {
        const fps = Math.round((frameCountRef.current * 1000) / elapsed)
        const renderTime = elapsed / frameCountRef.current

        // Memory usage (if available)
        const memoryInfo = (performance as any).memory
        let memoryUsage = 0
        if (memoryInfo) {
          memoryUsage = Math.round(memoryInfo.usedJSHeapSize / 1024 / 1024)
        }

        setMetrics(prev => ({
          ...prev,
          fps,
          renderTime: Math.round(renderTime * 100) / 100,
          memoryUsage
        }))

        frameCountRef.current = 0
        lastTimeRef.current = now
      }

      animationFrameId = requestAnimationFrame(updateMetrics)
    }

    updateMetrics()

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
    }
  }, [])

  return metrics
}

// Intersection Observer for lazy loading
export function useIntersectionObserver(
  elementRef: React.RefObject<Element>,
  options: IntersectionObserverInit = {}
) {
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [hasIntersected, setHasIntersected] = useState(false)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting)
      if (entry.isIntersecting && !hasIntersected) {
        setHasIntersected(true)
      }
    }, {
      threshold: 0.1,
      rootMargin: '50px',
      ...options
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [elementRef, hasIntersected, options])

  return { isIntersecting, hasIntersected }
}

// Optimized render hook with frame throttling
export function useOptimizedRender(
  callback: () => void,
  dependencies: any[],
  maxFPS: number = 60
) {
  const lastRenderTime = useRef(0)
  const animationFrameId = useRef<number>(0)
  const frameInterval = 1000 / maxFPS

  const optimizedCallback = useCallback(() => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current)
    }

    animationFrameId.current = requestAnimationFrame((currentTime) => {
      if (currentTime - lastRenderTime.current >= frameInterval) {
        callback()
        lastRenderTime.current = currentTime
      }
    })
  }, [callback, frameInterval])

  useEffect(() => {
    optimizedCallback()

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current)
      }
    }
  }, dependencies)

  return optimizedCallback
}

// Resource preloader hook
export function useResourcePreloader(resources: string[]) {
  const [loadedResources, setLoadedResources] = useState<Set<string>>(new Set())
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (resources.length === 0) {
      setIsLoading(false)
      return
    }

    let loadedCount = 0
    const totalResources = resources.length

    const loadResource = (url: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (url.endsWith('.jpg') || url.endsWith('.png') || url.endsWith('.webp')) {
          const img = new Image()
          img.onload = () => {
            setLoadedResources(prev => new Set([...prev, url]))
            loadedCount++
            setLoadingProgress((loadedCount / totalResources) * 100)
            resolve()
          }
          img.onerror = reject
          img.src = url
        } else {
          // For other resources, simulate loading
          setTimeout(() => {
            setLoadedResources(prev => new Set([...prev, url]))
            loadedCount++
            setLoadingProgress((loadedCount / totalResources) * 100)
            resolve()
          }, Math.random() * 1000 + 500)
        }
      })
    }

    Promise.allSettled(resources.map(loadResource))
      .then(() => {
        setIsLoading(false)
      })

  }, [resources])

  return { loadedResources, loadingProgress, isLoading }
}

// Debounced value hook for performance
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

// Throttled callback hook
export function useThrottledCallback(
  callback: (...args: any[]) => void,
  delay: number
) {
  const lastCall = useRef(0)
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  return useCallback((...args: any[]) => {
    const now = Date.now()
    
    if (now - lastCall.current >= delay) {
      callback(...args)
      lastCall.current = now
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      
      timeoutRef.current = setTimeout(() => {
        callback(...args)
        lastCall.current = Date.now()
      }, delay - (now - lastCall.current))
    }
  }, [callback, delay])
}

// Virtual scrolling hook for large lists
export function useVirtualScrolling(
  items: any[],
  itemHeight: number,
  containerHeight: number
) {
  const [scrollTop, setScrollTop] = useState(0)

  const visibleItems = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight)
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      items.length
    )

    return {
      startIndex,
      endIndex,
      visibleItems: items.slice(startIndex, endIndex),
      totalHeight: items.length * itemHeight,
      offsetY: startIndex * itemHeight
    }
  }, [items, itemHeight, containerHeight, scrollTop])

  const handleScroll = useThrottledCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop)
  }, 16) // ~60fps

  return {
    ...visibleItems,
    handleScroll
  }
}

// Memory usage optimizer
export function useMemoryOptimizer() {
  const [memoryPressure, setMemoryPressure] = useState<'normal' | 'medium' | 'high'>('normal')
  
  useEffect(() => {
    const checkMemory = () => {
      const memoryInfo = (performance as any).memory
      if (memoryInfo) {
        const usage = memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit
        
        if (usage > 0.8) {
          setMemoryPressure('high')
        } else if (usage > 0.6) {
          setMemoryPressure('medium')
        } else {
          setMemoryPressure('normal')
        }
      }
    }

    const interval = setInterval(checkMemory, 5000)
    checkMemory()

    return () => clearInterval(interval)
  }, [])

  const optimizeMemory = useCallback(() => {
    if (memoryPressure === 'high') {
      // Force garbage collection (if available)
      if ((window as any).gc) {
        (window as any).gc()
      }
      
      // Clear caches
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => caches.delete(name))
        })
      }
    }
  }, [memoryPressure])

  return { memoryPressure, optimizeMemory }
}

// Adaptive quality hook
export function useAdaptiveQuality() {
  const [qualityLevel, setQualityLevel] = useState<'high' | 'medium' | 'low'>('high')
  const performanceMetrics = usePerformanceMonitor()
  const { memoryPressure } = useMemoryOptimizer()

  useEffect(() => {
    const fps = performanceMetrics.fps
    
    if (fps < 30 || memoryPressure === 'high') {
      setQualityLevel('low')
    } else if (fps < 45 || memoryPressure === 'medium') {
      setQualityLevel('medium')
    } else {
      setQualityLevel('high')
    }
  }, [performanceMetrics.fps, memoryPressure])

  const getQualitySettings = useCallback(() => {
    switch (qualityLevel) {
      case 'low':
        return {
          textureSize: 256,
          shadowQuality: 'off',
          antialiasing: false,
          particleCount: 50,
          animationQuality: 'low',
          renderScale: 0.7
        }
      case 'medium':
        return {
          textureSize: 512,
          shadowQuality: 'medium',
          antialiasing: true,
          particleCount: 100,
          animationQuality: 'medium',
          renderScale: 0.85
        }
      case 'high':
      default:
        return {
          textureSize: 1024,
          shadowQuality: 'high',
          antialiasing: true,
          particleCount: 200,
          animationQuality: 'high',
          renderScale: 1.0
        }
    }
  }, [qualityLevel])

  return { qualityLevel, qualitySettings: getQualitySettings(), performanceMetrics }
}