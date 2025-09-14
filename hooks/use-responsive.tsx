"use client"

import { useState, useEffect, useCallback } from 'react'
import { useMonitoring } from '@/lib/monitoring'

// Screen size breakpoints
const BREAKPOINTS = {
  xs: 320,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
} as const

type Breakpoint = keyof typeof BREAKPOINTS
type ScreenSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

// Hook for responsive behavior
export function useResponsive() {
  const [screenSize, setScreenSize] = useState<ScreenSize>('lg')
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 })
  const [isMobile, setIsMobile] = useState(false)
  const [isTablet, setIsTablet] = useState(false)
  const [isDesktop, setIsDesktop] = useState(true)
  const { trackAction } = useMonitoring()

  const getScreenSize = useCallback((width: number): ScreenSize => {
    if (width < BREAKPOINTS.sm) return 'xs'
    if (width < BREAKPOINTS.md) return 'sm'
    if (width < BREAKPOINTS.lg) return 'md'
    if (width < BREAKPOINTS.xl) return 'lg'
    if (width < BREAKPOINTS['2xl']) return 'xl'
    return '2xl'
  }, [])

  const updateScreenSize = useCallback(() => {
    const width = window.innerWidth
    const height = window.innerHeight
    
    setWindowSize({ width, height })
    
    const newScreenSize = getScreenSize(width)
    setScreenSize(newScreenSize)
    
    setIsMobile(width < BREAKPOINTS.md)
    setIsTablet(width >= BREAKPOINTS.md && width < BREAKPOINTS.lg)
    setIsDesktop(width >= BREAKPOINTS.lg)
  }, [getScreenSize])

  useEffect(() => {
    updateScreenSize()
    
    let resizeTimer: NodeJS.Timeout
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        updateScreenSize()
        trackAction('screen_resize', {
          width: window.innerWidth,
          height: window.innerHeight,
          screenSize: getScreenSize(window.innerWidth)
        })
      }, 150)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(resizeTimer)
    }
  }, [updateScreenSize, getScreenSize, trackAction])

  const isBreakpoint = useCallback((breakpoint: Breakpoint, direction: 'up' | 'down' = 'up') => {
    const breakpointValue = BREAKPOINTS[breakpoint]
    return direction === 'up' 
      ? windowSize.width >= breakpointValue
      : windowSize.width < breakpointValue
  }, [windowSize.width])

  const isBetweenBreakpoints = useCallback((min: Breakpoint, max: Breakpoint) => {
    return windowSize.width >= BREAKPOINTS[min] && windowSize.width < BREAKPOINTS[max]
  }, [windowSize.width])

  return {
    screenSize,
    windowSize,
    isMobile,
    isTablet,
    isDesktop,
    isBreakpoint,
    isBetweenBreakpoints,
    breakpoints: BREAKPOINTS
  }
}

// Hook for device detection
export function useDeviceDetection() {
  const [deviceInfo, setDeviceInfo] = useState({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isTouchDevice: false,
    isIOS: false,
    isAndroid: false,
    browserName: 'unknown',
    osName: 'unknown'
  })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const userAgent = navigator.userAgent
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    
    // Device type detection
    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)
    const isTabletDevice = /iPad|Android/i.test(userAgent) && !/Mobile/i.test(userAgent)
    
    // OS detection
    const isIOS = /iPad|iPhone|iPod/.test(userAgent)
    const isAndroid = /Android/.test(userAgent)
    
    // Browser detection
    let browserName = 'unknown'
    if (userAgent.includes('Chrome')) browserName = 'chrome'
    else if (userAgent.includes('Firefox')) browserName = 'firefox'
    else if (userAgent.includes('Safari')) browserName = 'safari'
    else if (userAgent.includes('Edge')) browserName = 'edge'
    
    // OS name detection
    let osName = 'unknown'
    if (isIOS) osName = 'ios'
    else if (isAndroid) osName = 'android'
    else if (userAgent.includes('Windows')) osName = 'windows'
    else if (userAgent.includes('Mac')) osName = 'macos'
    else if (userAgent.includes('Linux')) osName = 'linux'

    setDeviceInfo({
      isMobile: isMobileDevice,
      isTablet: isTabletDevice,
      isDesktop: !isMobileDevice && !isTabletDevice,
      isTouchDevice,
      isIOS,
      isAndroid,
      browserName,
      osName
    })
  }, [])

  return deviceInfo
}

// Hook for orientation detection
export function useOrientation() {
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait')
  const { trackAction } = useMonitoring()

  useEffect(() => {
    const updateOrientation = () => {
      const newOrientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape'
      setOrientation(newOrientation)
      trackAction('orientation_change', { orientation: newOrientation })
    }

    updateOrientation()
    window.addEventListener('orientationchange', updateOrientation)
    window.addEventListener('resize', updateOrientation)

    return () => {
      window.removeEventListener('orientationchange', updateOrientation)
      window.removeEventListener('resize', updateOrientation)
    }
  }, [trackAction])

  return orientation
}

// Responsive component wrapper
interface ResponsiveProps {
  children: React.ReactNode
  breakpoint?: Breakpoint
  direction?: 'up' | 'down'
  fallback?: React.ReactNode
}

export function Responsive({ 
  children, 
  breakpoint = 'md', 
  direction = 'up',
  fallback = null 
}: ResponsiveProps) {
  const { isBreakpoint } = useResponsive()
  
  if (isBreakpoint(breakpoint, direction)) {
    return <>{children}</>
  }
  
  return <>{fallback}</>
}

// Show only on mobile
export function MobileOnly({ children }: { children: React.ReactNode }) {
  return (
    <Responsive breakpoint="md" direction="down">
      {children}
    </Responsive>
  )
}

// Show only on tablet
export function TabletOnly({ children }: { children: React.ReactNode }) {
  const { isBetweenBreakpoints } = useResponsive()
  
  if (isBetweenBreakpoints('md', 'lg')) {
    return <>{children}</>
  }
  
  return null
}

// Show only on desktop
export function DesktopOnly({ children }: { children: React.ReactNode }) {
  return (
    <Responsive breakpoint="lg" direction="up">
      {children}
    </Responsive>
  )
}

// Hook for responsive values
export function useResponsiveValue<T>(values: Partial<Record<ScreenSize, T>>, defaultValue: T): T {
  const { screenSize } = useResponsive()
  return values[screenSize] ?? defaultValue
}