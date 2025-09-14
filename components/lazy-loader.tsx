"use client"

import React, { Suspense, lazy, ComponentType } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

interface LazyComponentProps {
  component: () => Promise<{ default: ComponentType<any> }>
  fallback?: React.ReactNode
  errorFallback?: React.ReactNode
  delay?: number
}

const DefaultFallback = () => (
  <Card className="w-full h-96">
    <CardContent className="flex items-center justify-center h-full">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500" />
        <div className="space-y-2">
          <div className="text-lg font-medium text-gray-900">Loading Component</div>
          <div className="text-sm text-gray-600">Please wait while we prepare the experience...</div>
        </div>
      </div>
    </CardContent>
  </Card>
)

const DefaultErrorFallback = () => (
  <Card className="w-full h-96 border-red-200">
    <CardContent className="flex items-center justify-center h-full">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-red-500 text-xl">⚠️</span>
        </div>
        <div className="space-y-2">
          <div className="text-lg font-medium text-red-600">Failed to Load</div>
          <div className="text-sm text-gray-600">This component could not be loaded. Please try refreshing the page.</div>
        </div>
      </div>
    </CardContent>
  </Card>
)

export function LazyComponent({ 
  component, 
  fallback = <DefaultFallback />, 
  errorFallback = <DefaultErrorFallback />,
  delay = 0,
  ...props 
}: LazyComponentProps & any) {
  // Create lazy component with optional delay
  const LazyLoadedComponent = lazy(() => {
    if (delay > 0) {
      return new Promise(resolve => {
        setTimeout(() => {
          resolve(component())
        }, delay)
      })
    }
    return component()
  })

  return (
    <Suspense fallback={fallback}>
      <ErrorBoundary fallback={errorFallback}>
        <LazyLoadedComponent {...props} />
      </ErrorBoundary>
    </Suspense>
  )
}

// Error Boundary Component
interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('LazyComponent Error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }

    return this.props.children
  }
}

// Pre-built lazy components for common heavy components
export const Lazy3DViewer = (props: any) => (
  <LazyComponent
    component={() => import('./car-3d-viewer').then(module => ({ default: module.Car3DViewer }))}
    {...props}
  />
)

export const LazyARPreview = (props: any) => (
  <LazyComponent
    component={() => import('./ar-preview').then(module => ({ default: module.ARPreview }))}
    {...props}
  />
)

export const LazyVoiceAssistant = (props: any) => (
  <LazyComponent
    component={() => import('./voice-assistant').then(module => ({ default: module.VoiceAssistant }))}
    {...props}
  />
)

export const LazySmartRecommendations = (props: any) => (
  <LazyComponent
    component={() => import('./smart-recommendations').then(module => ({ default: module.SmartRecommendations }))}
    {...props}
  />
)

// Intersection Observer Hook for lazy loading on scroll
import { useState, useEffect, useRef } from "react"

export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLDivElement | null>, boolean] {
  const [isIntersecting, setIsIntersecting] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting)
    }, {
      threshold: 0.1,
      ...options
    })

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => {
      observer.disconnect()
    }
  }, [options])

  return [ref, isIntersecting]
}

// Lazy loading container with intersection observer
interface LazyContainerProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  className?: string
  threshold?: number
}

export function LazyContainer({ 
  children, 
  fallback = <DefaultFallback />, 
  className = "",
  threshold = 0.1 
}: LazyContainerProps) {
  const [ref, isIntersecting] = useIntersectionObserver({ threshold })
  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    if (isIntersecting && !hasLoaded) {
      setHasLoaded(true)
    }
  }, [isIntersecting, hasLoaded])

  return (
    <div ref={ref} className={className}>
      {hasLoaded ? children : fallback}
    </div>
  )
}