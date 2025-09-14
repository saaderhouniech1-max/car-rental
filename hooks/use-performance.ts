"use client"

import { useEffect, useRef, useCallback, useState } from "react"

interface PerformanceMetric {
  name: string
  startTime: number
  endTime?: number
  duration?: number
  timestamp: number
}

interface UsePerformanceOptions {
  reportToAnalytics?: boolean
  threshold?: number // Report only if duration exceeds threshold (ms)
}

// Performance monitoring hook
export function usePerformance(
  componentName: string, 
  options: UsePerformanceOptions = {}
) {
  const { reportToAnalytics = false, threshold = 100 } = options
  const startTimeRef = useRef<number>(0)
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([])

  const startMeasurement = useCallback((measureName?: string) => {
    const name = measureName || componentName
    startTimeRef.current = performance.now()
    
    // Store start metric
    const metric: PerformanceMetric = {
      name,
      startTime: startTimeRef.current,
      timestamp: Date.now()
    }
    
    setMetrics(prev => [...prev, metric])
    
    if (performance.mark) {
      performance.mark(`${name}-start`)
    }
  }, [componentName])

  const endMeasurement = useCallback((measureName?: string) => {
    const endTime = performance.now()
    const name = measureName || componentName
    const duration = endTime - startTimeRef.current

    // Update metrics
    setMetrics(prev => prev.map(metric => 
      metric.name === name && !metric.endTime
        ? { ...metric, endTime, duration }
        : metric
    ))

    if (performance.mark && performance.measure) {
      performance.mark(`${name}-end`)
      performance.measure(`${name}-duration`, `${name}-start`, `${name}-end`)
    }

    // Report if duration exceeds threshold
    if (duration > threshold) {
      console.warn(`🐌 Slow component detected: ${name} took ${duration.toFixed(2)}ms`)
      
      if (reportToAnalytics && typeof window !== 'undefined') {
        // Report to analytics service
        reportPerformanceMetric({
          component: name,
          duration,
          timestamp: Date.now(),
          userAgent: navigator.userAgent,
          url: window.location.href
        })
      }
    }

    return duration
  }, [componentName, threshold, reportToAnalytics])

  const getMetrics = useCallback(() => {
    return metrics.filter(m => m.duration !== undefined)
  }, [metrics])

  const clearMetrics = useCallback(() => {
    setMetrics([])
  }, [])

  return {
    startMeasurement,
    endMeasurement,
    getMetrics,
    clearMetrics
  }
}

// Web Vitals monitoring
export function useWebVitals() {
  const [vitals, setVitals] = useState<{
    lcp?: number
    fid?: number
    cls?: number
    fcp?: number
    ttfb?: number
  }>({})

  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined') return

    // Fallback implementation without web-vitals library
    // This provides basic timing metrics
    const measureTiming = () => {
      if ('performance' in window && 'getEntriesByType' in performance) {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        if (navigation) {
          setVitals(prev => ({
            ...prev,
            ttfb: navigation.responseStart - navigation.requestStart,
            fcp: navigation.domContentLoadedEventEnd - navigation.fetchStart
          }))
        }
      }
    }

    measureTiming()
  }, [])

  return vitals
}

// Memory usage monitoring
export function useMemoryMonitoring() {
  const [memoryInfo, setMemoryInfo] = useState<{
    usedJSHeapSize?: number
    totalJSHeapSize?: number
    jsHeapSizeLimit?: number
  }>({})

  useEffect(() => {
    const updateMemoryInfo = () => {
      if ('memory' in performance && (performance as any).memory) {
        const memory = (performance as any).memory
        setMemoryInfo({
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit
        })
      }
    }

    // Update immediately
    updateMemoryInfo()

    // Update every 5 seconds
    const interval = setInterval(updateMemoryInfo, 5000)

    return () => clearInterval(interval)
  }, [])

  return memoryInfo
}

// Resource timing monitoring
export function useResourceTiming() {
  const [resources, setResources] = useState<PerformanceResourceTiming[]>([])

  useEffect(() => {
    const updateResources = () => {
      const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      setResources(entries)
    }

    // Update immediately
    updateResources()

    // Listen for new resources
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries() as PerformanceResourceTiming[]
      setResources(prev => [...prev, ...entries])
    })

    observer.observe({ entryTypes: ['resource'] })

    return () => {
      observer.disconnect()
    }
  }, [])

  return resources
}

// Analytics reporting function
async function reportPerformanceMetric(data: {
  component: string
  duration: number
  timestamp: number
  userAgent: string
  url: string
}) {
  try {
    // Send to monitoring API
    await fetch('/api/monitoring/logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        level: 'info',
        message: `Performance metric: ${data.component}`,
        data,
        timestamp: new Date().toISOString()
      })
    })
  } catch (error) {
    console.error('Failed to report performance metric:', error)
  }
}