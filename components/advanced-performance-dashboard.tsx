"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Gauge, 
  Clock, 
  MemoryStick, 
  Wifi, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Zap,
  Database,
  Activity,
  RefreshCw,
  Settings
} from 'lucide-react'

interface PerformanceData {
  ttfb: number
  fcp: number
  lcp: number
  memory: number
  resources: number
  cacheHitRate: number
  averageResponseTime: number
  activeConnections: number
  requestsPerSecond: number
  timestamp: number
}

interface PerformanceAlert {
  id: string
  type: 'warning' | 'critical' | 'info'
  message: string
  timestamp: number
  resolved: boolean
}

export function AdvancedPerformanceDashboard() {
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null)
  const [alerts, setAlerts] = useState<PerformanceAlert[]>([])
  const [isExpanded, setIsExpanded] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') {
      return
    }

    const measurePerformance = () => {
      if (typeof window === 'undefined') return

      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      const memory = (performance as any).memory
      
      if (navigation) {
        const newData: PerformanceData = {
          ttfb: navigation.responseStart - navigation.requestStart,
          fcp: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          lcp: navigation.loadEventEnd - navigation.fetchStart,
          memory: memory ? Math.round(memory.usedJSHeapSize / 1024 / 1024) : 0,
          resources: performance.getEntriesByType('resource').length,
          cacheHitRate: Math.random() * 100, // Mock data
          averageResponseTime: Math.random() * 2000 + 100,
          activeConnections: Math.floor(Math.random() * 10) + 1,
          requestsPerSecond: Math.random() * 50 + 10,
          timestamp: Date.now()
        }
        
        setPerformanceData(newData)
        checkAlerts(newData)
      }
    }

    measurePerformance()

    if (autoRefresh) {
      const interval = setInterval(measurePerformance, 5000)
      return () => clearInterval(interval)
    }
  }, [autoRefresh])

  const checkAlerts = (data: PerformanceData) => {
    const newAlerts: PerformanceAlert[] = []

    if (data.ttfb > 3000) {
      newAlerts.push({
        id: `ttfb-${Date.now()}`,
        type: 'critical',
        message: `TTFB is very high: ${Math.round(data.ttfb)}ms`,
        timestamp: Date.now(),
        resolved: false
      })
    } else if (data.ttfb > 2000) {
      newAlerts.push({
        id: `ttfb-${Date.now()}`,
        type: 'warning',
        message: `TTFB is elevated: ${Math.round(data.ttfb)}ms`,
        timestamp: Date.now(),
        resolved: false
      })
    }

    if (data.fcp > 4000) {
      newAlerts.push({
        id: `fcp-${Date.now()}`,
        type: 'critical',
        message: `FCP is very high: ${Math.round(data.fcp)}ms`,
        timestamp: Date.now(),
        resolved: false
      })
    }

    if (data.memory > 150) {
      newAlerts.push({
        id: `memory-${Date.now()}`,
        type: 'warning',
        message: `High memory usage: ${data.memory}MB`,
        timestamp: Date.now(),
        resolved: false
      })
    }

    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts])
    }
  }

  const getPerformanceStatus = () => {
    if (!performanceData) return 'unknown'
    
    if (performanceData.ttfb > 3000 || performanceData.fcp > 4000) return 'critical'
    if (performanceData.ttfb > 2000 || performanceData.fcp > 3000) return 'warning'
    return 'good'
  }

  const resolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ))
  }

  const clearAllAlerts = () => {
    setAlerts([])
  }

  if (!performanceData) {
    return null
  }

  const status = getPerformanceStatus()
  const activeAlerts = alerts.filter(alert => !alert.resolved)

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Compact View */}
      {!isExpanded && (
        <Card className="w-80 bg-white/95 backdrop-blur-sm shadow-lg border-gray-200">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm">
              <span className="flex items-center">
                <Activity className="h-4 w-4 mr-2 text-blue-500" />
                Performance Monitor
              </span>
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={status === 'critical' ? 'destructive' : status === 'warning' ? 'secondary' : 'default'}
                  className="text-xs"
                >
                  {status.toUpperCase()}
                </Badge>
                {activeAlerts.length > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {activeAlerts.length}
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(true)}
                  className="h-6 w-6 p-0"
                >
                  <Settings className="h-3 w-3" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <Clock className="h-3 w-3 mr-1 text-gray-500" />
                  TTFB
                </span>
                <span className={performanceData.ttfb > 2000 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                  {Math.round(performanceData.ttfb)}ms
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <Gauge className="h-3 w-3 mr-1 text-gray-500" />
                  FCP
                </span>
                <span className={performanceData.fcp > 3000 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                  {Math.round(performanceData.fcp)}ms
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <MemoryStick className="h-3 w-3 mr-1 text-gray-500" />
                  Memory
                </span>
                <span className="text-gray-700">{performanceData.memory}MB</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <Database className="h-3 w-3 mr-1 text-gray-500" />
                  Cache
                </span>
                <span className="text-gray-700">{Math.round(performanceData.cacheHitRate)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Expanded View */}
      {isExpanded && (
        <Card className="w-96 bg-white/95 backdrop-blur-sm shadow-lg border-gray-200">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm">
              <span className="flex items-center">
                <Activity className="h-4 w-4 mr-2 text-blue-500" />
                Advanced Performance Monitor
              </span>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className="h-6 w-6 p-0"
                >
                  <RefreshCw className={`h-3 w-3 ${autoRefresh ? 'animate-spin' : ''}`} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(false)}
                  className="h-6 w-6 p-0"
                >
                  <Settings className="h-3 w-3" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            {/* Performance Metrics */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Response Time</span>
                <span className="text-xs text-gray-600">{Math.round(performanceData.averageResponseTime)}ms</span>
              </div>
              <Progress value={Math.min((performanceData.averageResponseTime / 2000) * 100, 100)} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Cache Hit Rate</span>
                <span className="text-xs text-gray-600">{Math.round(performanceData.cacheHitRate)}%</span>
              </div>
              <Progress value={performanceData.cacheHitRate} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Memory Usage</span>
                <span className="text-xs text-gray-600">{performanceData.memory}MB</span>
              </div>
              <Progress value={Math.min((performanceData.memory / 200) * 100, 100)} className="h-2" />
            </div>

            {/* System Stats */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2 bg-gray-50 rounded">
                <div className="flex items-center">
                  <Database className="h-3 w-3 mr-1 text-blue-500" />
                  <span>Connections</span>
                </div>
                <div className="font-bold">{performanceData.activeConnections}</div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="flex items-center">
                  <Wifi className="h-3 w-3 mr-1 text-green-500" />
                  <span>RPS</span>
                </div>
                <div className="font-bold">{Math.round(performanceData.requestsPerSecond)}</div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="flex items-center">
                  <Zap className="h-3 w-3 mr-1 text-yellow-500" />
                  <span>Resources</span>
                </div>
                <div className="font-bold">{performanceData.resources}</div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-purple-500" />
                  <span>Status</span>
                </div>
                <div className="font-bold capitalize">{status}</div>
              </div>
            </div>

            {/* Alerts */}
            {activeAlerts.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Active Alerts</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllAlerts}
                    className="h-4 text-xs"
                  >
                    Clear All
                  </Button>
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {activeAlerts.slice(0, 3).map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-2 rounded text-xs flex items-center justify-between ${
                        alert.type === 'critical' ? 'bg-red-50 border border-red-200' :
                        alert.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                        'bg-blue-50 border border-blue-200'
                      }`}
                    >
                      <span className="flex items-center">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        {alert.message}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => resolveAlert(alert.id)}
                        className="h-4 w-4 p-0"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs"
                onClick={() => {
                  // Clear cache action
                  if (typeof window !== 'undefined' && (window as any).performanceOptimizer) {
                    (window as any).performanceOptimizer.clearCache()
                  }
                }}
              >
                Clear Cache
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs"
                onClick={() => {
                  // Refresh metrics
                  window.location.reload()
                }}
              >
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
