"use client"

// Application Monitoring and Logging System
type LogLevel = 'error' | 'warn' | 'info' | 'debug'

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  context?: Record<string, any>
  userId?: string
  sessionId?: string
  url?: string
}

interface PerformanceMetric {
  name: string
  value: number
  timestamp: string
  context?: Record<string, any>
}

interface ErrorReport {
  message: string
  stack?: string
  componentStack?: string
  timestamp: string
  userAgent?: string
  url?: string
  userId?: string
  sessionId?: string
}

class MonitoringService {
  private logs: LogEntry[] = []
  private metrics: PerformanceMetric[] = []
  private sessionId: string = ''
  private userId?: string
  private maxLogEntries = 1000
  private isEnabled = true

  constructor() {
    this.sessionId = this.generateSessionId()
    this.initializeMonitoring()
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private initializeMonitoring() {
    if (typeof window === 'undefined') return

    // Track page visibility changes
    document.addEventListener('visibilitychange', () => {
      this.log('info', `Page visibility changed to: ${document.visibilityState}`)
    })

    // Track online/offline status
    window.addEventListener('online', () => {
      this.log('info', 'Connection restored')
    })

    window.addEventListener('offline', () => {
      this.log('warn', 'Connection lost')
    })

    // Track unhandled errors
    window.addEventListener('error', (event) => {
      this.reportError({
        message: event.message,
        stack: event.error?.stack,
        timestamp: new Date().toISOString(),
        url: event.filename,
        userAgent: navigator.userAgent
      })
    })

    // Track unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.reportError({
        message: `Unhandled Promise Rejection: ${event.reason}`,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent
      })
    })
  }

  setUserId(userId: string) {
    this.userId = userId
    this.log('info', 'User authenticated', { userId })
  }

  log(level: LogLevel, message: string, context?: Record<string, any>) {
    if (!this.isEnabled) return

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      userId: this.userId,
      sessionId: this.sessionId,
      url: typeof window !== 'undefined' ? window.location.href : undefined
    }

    this.logs.push(entry)
    
    // Keep only recent logs
    if (this.logs.length > this.maxLogEntries) {
      this.logs = this.logs.slice(-this.maxLogEntries)
    }

    // Console output in development
    if (process.env.NODE_ENV === 'development') {
      console[level](message, context)
    }

    // Send critical logs to server immediately
    if (level === 'error') {
      this.sendLogsToServer([entry])
    }
  }

  recordMetric(name: string, value: number, context?: Record<string, any>) {
    if (!this.isEnabled) return

    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: new Date().toISOString(),
      context
    }

    this.metrics.push(metric)
    
    // Keep only recent metrics
    if (this.metrics.length > 500) {
      this.metrics = this.metrics.slice(-500)
    }

    this.log('debug', `Metric recorded: ${name} = ${value}`, context)
  }

  reportError(error: ErrorReport) {
    if (!this.isEnabled) return

    const enhancedError: ErrorReport = {
      ...error,
      userId: this.userId,
      sessionId: this.sessionId
    }

    this.log('error', `Error reported: ${error.message}`, enhancedError)
    
    // Send to error tracking service
    this.sendErrorToServer(enhancedError)
  }

  trackUserAction(action: string, context?: Record<string, any>) {
    this.log('info', `User action: ${action}`, context)
    this.recordMetric('user_action', 1, { action, ...context })
  }

  trackPageView(path: string) {
    this.log('info', `Page view: ${path}`)
    this.recordMetric('page_view', 1, { path })
  }

  trackAPICall(endpoint: string, method: string, duration: number, status: number) {
    this.log('info', `API call: ${method} ${endpoint}`, { duration, status })
    this.recordMetric('api_call_duration', duration, { endpoint, method, status })
  }

  private async sendLogsToServer(logs: LogEntry[]) {
    try {
      await fetch('/api/monitoring/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logs })
      })
    } catch (error) {
      console.error('Failed to send logs to server:', error)
    }
  }

  private async sendErrorToServer(error: ErrorReport) {
    try {
      await fetch('/api/monitoring/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error })
      })
    } catch (err) {
      console.error('Failed to send error to server:', err)
    }
  }

  async flushLogs() {
    if (this.logs.length > 0) {
      await this.sendLogsToServer([...this.logs])
      this.logs = []
    }
  }

  getLogs(): LogEntry[] {
    return [...this.logs]
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics]
  }

  enable() {
    this.isEnabled = true
    this.log('info', 'Monitoring enabled')
  }

  disable() {
    this.isEnabled = false
    console.log('Monitoring disabled')
  }
}

// Create singleton instance
const monitoring = new MonitoringService()

// Export monitoring functions
export const logger = {
  error: (message: string, context?: Record<string, any>) => monitoring.log('error', message, context),
  warn: (message: string, context?: Record<string, any>) => monitoring.log('warn', message, context),
  info: (message: string, context?: Record<string, any>) => monitoring.log('info', message, context),
  debug: (message: string, context?: Record<string, any>) => monitoring.log('debug', message, context),
}

export const metrics = {
  record: (name: string, value: number, context?: Record<string, any>) => 
    monitoring.recordMetric(name, value, context),
  
  time: (name: string) => {
    const start = performance.now()
    return () => {
      const duration = performance.now() - start
      monitoring.recordMetric(name, duration)
      return duration
    }
  }
}

export const tracker = {
  error: (error: Error, componentStack?: string) => monitoring.reportError({
    message: error.message,
    stack: error.stack,
    componentStack,
    timestamp: new Date().toISOString(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    url: typeof window !== 'undefined' ? window.location.href : undefined
  }),
  
  action: (action: string, context?: Record<string, any>) => 
    monitoring.trackUserAction(action, context),
  
  pageView: (path: string) => monitoring.trackPageView(path),
  
  apiCall: (endpoint: string, method: string, duration: number, status: number) =>
    monitoring.trackAPICall(endpoint, method, duration, status)
}

export const monitoringService = {
  setUserId: (userId: string) => monitoring.setUserId(userId),
  flushLogs: () => monitoring.flushLogs(),
  getLogs: () => monitoring.getLogs(),
  getMetrics: () => monitoring.getMetrics(),
  enable: () => monitoring.enable(),
  disable: () => monitoring.disable()
}

// React Hook for monitoring
export function useMonitoring() {
  const trackAction = (action: string, context?: Record<string, any>) => {
    tracker.action(action, context)
  }

  const recordMetric = (name: string, value: number, context?: Record<string, any>) => {
    metrics.record(name, value, context)
  }

  const timeOperation = (name: string) => {
    return metrics.time(name)
  }

  return {
    trackAction,
    recordMetric,
    timeOperation,
    logger,
    tracker
  }
}