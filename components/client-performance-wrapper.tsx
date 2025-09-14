"use client"

import dynamic from 'next/dynamic'
import { Suspense } from 'react'

// Client-side dynamic import for performance dashboard
const PerformanceDashboard = dynamic(
  () => import('@/components/performance-dashboard').then(mod => ({ default: mod.PerformanceDashboard })),
  { 
    ssr: false,
    loading: () => null
  }
)

export function ClientPerformanceWrapper() {
  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Suspense fallback={null}>
      <PerformanceDashboard />
    </Suspense>
  )
}