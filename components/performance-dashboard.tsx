"use client"

import { useWebVitals, useMemoryMonitoring, useResourceTiming } from '@/hooks/use-performance'

export function PerformanceDashboard() {
  const vitals = useWebVitals()
  const memory = useMemoryMonitoring()
  const resources = useResourceTiming()

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black/80 text-white p-3 rounded-lg text-xs font-mono z-50 max-w-xs">
      <div className="font-semibold mb-2">Performance Monitor</div>
      
      {/* Web Vitals */}
      <div className="space-y-1">
        {vitals.ttfb && (
          <div>TTFB: {Math.round(vitals.ttfb)}ms</div>
        )}
        {vitals.fcp && (
          <div>FCP: {Math.round(vitals.fcp)}ms</div>
        )}
        {vitals.lcp && (
          <div>LCP: {Math.round(vitals.lcp)}ms</div>
        )}
      </div>

      {/* Memory Info */}
      {memory.usedJSHeapSize && (
        <div className="mt-2 pt-2 border-t border-gray-600">
          <div>Memory: {Math.round(memory.usedJSHeapSize / 1024 / 1024)}MB</div>
        </div>
      )}

      {/* Resource Count */}
      <div className="mt-2 pt-2 border-t border-gray-600">
        <div>Resources: {resources.length}</div>
      </div>
    </div>
  )
}