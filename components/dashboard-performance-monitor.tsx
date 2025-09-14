"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Gauge, Clock, MemoryStick, Wifi, AlertTriangle } from 'lucide-react'

interface PerformanceMetrics {
  ttfb: number
  fcp: number
  lcp: number
  memory: number
  resources: number
  timestamp: number
}

export function DashboardPerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Only show in development
    if (process.env.NODE_ENV !== 'development') {
      return
    }

    const measurePerformance = () => {
      if (typeof window === 'undefined') return

      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      const memory = (performance as any).memory
      
      if (navigation) {
        const newMetrics: PerformanceMetrics = {
          ttfb: navigation.responseStart - navigation.requestStart,
          fcp: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          lcp: navigation.loadEventEnd - navigation.fetchStart,
          memory: memory ? Math.round(memory.usedJSHeapSize / 1024 / 1024) : 0,
          resources: performance.getEntriesByType('resource').length,
          timestamp: Date.now()
        }
        
        setMetrics(newMetrics)
        
        // Show warning if performance is poor
        if (newMetrics.ttfb > 2000 || newMetrics.fcp > 3000) {
          setIsVisible(true)
        }
      }
    }

    // Measure after page load
    const timer = setTimeout(measurePerformance, 1000)
    
    return () => clearTimeout(timer)
  }, [])

  if (!isVisible || !metrics) {
    return null
  }

  const getPerformanceStatus = () => {
    if (metrics.ttfb > 3000 || metrics.fcp > 4000) return 'critical'
    if (metrics.ttfb > 2000 || metrics.fcp > 3000) return 'warning'
    return 'good'
  }

  const status = getPerformanceStatus()

  return (
    <Card className="fixed bottom-4 right-4 w-80 bg-white/95 backdrop-blur-sm border-red-200 shadow-lg z-50">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-sm">
          <span className="flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
            Performance Alert
          </span>
          <Badge 
            variant={status === 'critical' ? 'destructive' : 'secondary'}
            className="text-xs"
          >
            {status.toUpperCase()}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center">
              <Clock className="h-3 w-3 mr-1 text-gray-500" />
              TTFB
            </span>
            <span className={metrics.ttfb > 2000 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
              {Math.round(metrics.ttfb)}ms
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center">
              <Gauge className="h-3 w-3 mr-1 text-gray-500" />
              FCP
            </span>
            <span className={metrics.fcp > 3000 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
              {Math.round(metrics.fcp)}ms
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center">
              <MemoryStick className="h-3 w-3 mr-1 text-gray-500" />
              Memory
            </span>
            <span className="text-gray-700">{metrics.memory}MB</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center">
              <Wifi className="h-3 w-3 mr-1 text-gray-500" />
              Resources
            </span>
            <span className="text-gray-700">{metrics.resources}</span>
          </div>
        </div>
        
        <div className="mt-3 pt-2 border-t border-gray-200">
          <button
            onClick={() => setIsVisible(false)}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            Dismiss
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
