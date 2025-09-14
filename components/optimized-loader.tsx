"use client"

import { useState, useEffect, useRef } from 'react'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  useResourcePreloader, 
  usePerformanceMonitor, 
  useAdaptiveQuality 
} from '@/hooks/use-performance-optimization'
import {
  Loader2, Zap, Gauge, MemoryStick, Eye, Settings,
  ChevronDown, ChevronUp, Cpu, HardDrive, Wifi
} from 'lucide-react'

interface OptimizedLoaderProps {
  resources?: string[]
  onLoadComplete?: () => void
  children?: React.ReactNode
  enablePerformanceMode?: boolean
  showAdvancedMetrics?: boolean
}

export function OptimizedLoader({ 
  resources = [], 
  onLoadComplete,
  children,
  enablePerformanceMode = true,
  showAdvancedMetrics = false
}: OptimizedLoaderProps) {
  const [loadingStage, setLoadingStage] = useState<'initializing' | 'loading' | 'optimizing' | 'complete'>('initializing')
  const [showDetails, setShowDetails] = useState(false)
  const [adaptiveSettings, setAdaptiveSettings] = useState<any>(null)
  
  const { loadingProgress, isLoading } = useResourcePreloader(resources)
  const performanceMetrics = usePerformanceMonitor()
  const { qualityLevel, qualitySettings } = useAdaptiveQuality()
  
  const stageRef = useRef<HTMLDivElement>(null)

  // Loading stages with realistic timing
  useEffect(() => {
    const stages = [
      { stage: 'initializing', duration: 800, progress: 10 },
      { stage: 'loading', duration: 2000, progress: 70 },
      { stage: 'optimizing', duration: 1200, progress: 95 },
      { stage: 'complete', duration: 500, progress: 100 }
    ]

    let currentStageIndex = 0
    let stageTimer: NodeJS.Timeout

    const nextStage = () => {
      if (currentStageIndex < stages.length - 1) {
        currentStageIndex++
        const stage = stages[currentStageIndex]
        setLoadingStage(stage.stage as any)
        
        if (stage.stage === 'optimizing' && enablePerformanceMode) {
          setAdaptiveSettings(qualitySettings)
        }
        
        if (stage.stage !== 'complete') {
          stageTimer = setTimeout(nextStage, stage.duration)
        } else {
          onLoadComplete?.()
        }
      }
    }

    // Start the loading sequence
    stageTimer = setTimeout(nextStage, stages[0].duration)

    return () => {
      if (stageTimer) clearTimeout(stageTimer)
    }
  }, [enablePerformanceMode, qualitySettings, onLoadComplete])

  const getStageInfo = () => {
    switch (loadingStage) {
      case 'initializing':
        return {
          title: 'Initializing 3D Engine',
          description: 'Setting up WebGL context and shaders',
          icon: Loader2,
          color: 'text-blue-400',
          bgColor: 'bg-blue-500/20'
        }
      case 'loading':
        return {
          title: 'Loading Assets',
          description: 'Downloading 3D models, textures, and materials',
          icon: HardDrive,
          color: 'text-cyan-400',
          bgColor: 'bg-cyan-500/20'
        }
      case 'optimizing':
        return {
          title: 'Optimizing Performance',
          description: 'Adapting quality settings based on device capabilities',
          icon: Zap,
          color: 'text-green-400',
          bgColor: 'bg-green-500/20'
        }
      case 'complete':
        return {
          title: 'Ready to Launch',
          description: 'All systems ready for 3D/AR experience',
          icon: Eye,
          color: 'text-purple-400',
          bgColor: 'bg-purple-500/20'
        }
    }
  }

  const stageInfo = getStageInfo()
  const IconComponent = stageInfo.icon
  
  const overallProgress = isLoading ? loadingProgress : (() => {
    switch (loadingStage) {
      case 'initializing': return 15
      case 'loading': return 40 + (loadingProgress * 0.4)
      case 'optimizing': return 85
      case 'complete': return 100
      default: return 0
    }
  })()

  if (loadingStage === 'complete') {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10">
        <CardContent className="p-8">
          {/* Loading Animation */}
          <div className="text-center mb-8">
            <div className={`relative w-24 h-24 mx-auto mb-6 rounded-full ${stageInfo.bgColor} flex items-center justify-center`}>
              <IconComponent 
                className={`h-12 w-12 ${stageInfo.color} ${loadingStage === 'initializing' ? 'animate-spin' : 'animate-pulse'}`} 
              />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 animate-spin"></div>
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-2">{stageInfo.title}</h2>
            <p className="text-white/70 text-sm mb-6">{stageInfo.description}</p>
            
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-white/80">
                <span>Progress</span>
                <span>{Math.round(overallProgress)}%</span>
              </div>
              <Progress value={overallProgress} className="h-2" />
            </div>
          </div>

          {/* Performance Metrics (if enabled) */}
          {enablePerformanceMode && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white/80 text-sm">Performance Optimization</span>
                <Badge className={`${
                  qualityLevel === 'high' ? 'bg-green-500/20 text-green-400' :
                  qualityLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {qualityLevel.toUpperCase()}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-white/5 rounded">
                  <Cpu className="h-4 w-4 text-cyan-400 mx-auto mb-1" />
                  <div className="text-xs text-white/60">FPS</div>
                  <div className="text-sm font-bold text-white">{performanceMetrics.fps}</div>
                </div>
                <div className="p-2 bg-white/5 rounded">
                  <MemoryStick className="h-4 w-4 text-green-400 mx-auto mb-1" />
                  <div className="text-xs text-white/60">Memory</div>
                  <div className="text-sm font-bold text-white">{performanceMetrics.memoryUsage}MB</div>
                </div>
                <div className="p-2 bg-white/5 rounded">
                  <Gauge className="h-4 w-4 text-purple-400 mx-auto mb-1" />
                  <div className="text-xs text-white/60">Render</div>
                  <div className="text-sm font-bold text-white">{performanceMetrics.renderTime}ms</div>
                </div>
              </div>
            </div>
          )}

          {/* Advanced Metrics Toggle */}
          {showAdvancedMetrics && (
            <div className="mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
                className="w-full bg-white/5 border-white/20 text-white hover:bg-white/10"
              >
                Advanced Details
                {showDetails ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
              </Button>

              {showDetails && adaptiveSettings && (
                <div className="mt-4 space-y-3 p-4 bg-white/5 rounded-lg">
                  <h4 className="text-sm font-medium text-white/80">Adaptive Quality Settings</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white/60">Texture Size:</span>
                      <span className="text-white">{adaptiveSettings.textureSize}px</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Shadows:</span>
                      <span className="text-white">{adaptiveSettings.shadowQuality}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Antialiasing:</span>
                      <span className="text-white">{adaptiveSettings.antialiasing ? 'On' : 'Off'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Render Scale:</span>
                      <span className="text-white">{(adaptiveSettings.renderScale * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Particles:</span>
                      <span className="text-white">{adaptiveSettings.particleCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Animation:</span>
                      <span className="text-white">{adaptiveSettings.animationQuality}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Loading Tips */}
          <div className="mt-6 p-3 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
            <div className="flex items-start space-x-2">
              <Wifi className="h-4 w-4 text-cyan-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-cyan-400 text-sm font-medium">Pro Tip</p>
                <p className="text-cyan-300/80 text-xs">
                  {loadingStage === 'initializing' && "Checking device capabilities for optimal experience"}
                  {loadingStage === 'loading' && "Using progressive loading for faster startup times"}
                  {loadingStage === 'optimizing' && "Automatically adjusting quality based on performance"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Wrapper component for lazy loading with intersection observer
export function LazyOptimizedLoader({ 
  children, 
  fallback,
  ...props 
}: OptimizedLoaderProps & {
  fallback?: React.ReactNode
}) {
  const [shouldLoad, setShouldLoad] = useState(false)
  const observerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    )

    if (observerRef.current) {
      observer.observe(observerRef.current)
    }

    return () => observer.disconnect()
  }, [])

  if (!shouldLoad) {
    return (
      <div ref={observerRef} className="min-h-screen flex items-center justify-center">
        {fallback || (
          <div className="text-center">
            <Loader2 className="h-8 w-8 text-cyan-400 animate-spin mx-auto mb-4" />
            <p className="text-white/60">Preparing 3D experience...</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <OptimizedLoader {...props}>
      {children}
    </OptimizedLoader>
  )
}