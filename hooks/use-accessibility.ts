"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import { useMonitoring } from '@/lib/monitoring'

// Accessibility preferences interface
interface AccessibilityPreferences {
  reducedMotion: boolean
  highContrast: boolean
  largeText: boolean
  screenReaderOptimized: boolean
  keyboardNavigation: boolean
  colorBlindFriendly: boolean
  audioDescriptions: boolean
  focusVisible: boolean
}

// Hook for accessibility preferences
export function useAccessibility() {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>({
    reducedMotion: false,
    highContrast: false,
    largeText: false,
    screenReaderOptimized: false,
    keyboardNavigation: false,
    colorBlindFriendly: false,
    audioDescriptions: false,
    focusVisible: false
  })
  const { trackAction } = useMonitoring()

  useEffect(() => {
    // Check system preferences
    const mediaQueries = {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)'),
      highContrast: window.matchMedia('(prefers-contrast: high)'),
      largeText: window.matchMedia('(prefers-font-size: large)')
    }

    const updatePreferences = () => {
      const newPreferences = {
        ...preferences,
        reducedMotion: mediaQueries.reducedMotion.matches,
        highContrast: mediaQueries.highContrast.matches,
        largeText: mediaQueries.largeText.matches,
        screenReaderOptimized: window.navigator.userAgent.includes('JAWS') || 
                             window.navigator.userAgent.includes('NVDA') ||
                             window.navigator.userAgent.includes('VoiceOver'),
        keyboardNavigation: false // Will be set when keyboard navigation is detected
      }
      
      setPreferences(newPreferences)
      trackAction('accessibility_preferences_updated', newPreferences)
    }

    updatePreferences()

    // Listen for changes
    Object.values(mediaQueries).forEach(mq => {
      mq.addEventListener('change', updatePreferences)
    })

    // Detect keyboard navigation
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setPreferences(prev => ({ ...prev, keyboardNavigation: true }))
        document.removeEventListener('keydown', handleKeydown)
      }
    }
    document.addEventListener('keydown', handleKeydown)

    return () => {
      Object.values(mediaQueries).forEach(mq => {
        mq.removeEventListener('change', updatePreferences)
      })
      document.removeEventListener('keydown', handleKeydown)
    }
  }, [trackAction])

  const updatePreference = useCallback((key: keyof AccessibilityPreferences, value: boolean) => {
    setPreferences(prev => {
      const newPrefs = { ...prev, [key]: value }
      localStorage.setItem('accessibility-preferences', JSON.stringify(newPrefs))
      trackAction('accessibility_preference_changed', { key, value })
      return newPrefs
    })
  }, [trackAction])

  return {
    preferences,
    updatePreference
  }
}

// Hook for focus management
export function useFocusManagement() {
  const focusStackRef = useRef<HTMLElement[]>([])
  const { trackAction } = useMonitoring()

  const pushFocus = useCallback((element: HTMLElement) => {
    if (document.activeElement instanceof HTMLElement) {
      focusStackRef.current.push(document.activeElement)
    }
    element.focus()
    trackAction('focus_pushed', { elementTag: element.tagName })
  }, [trackAction])

  const popFocus = useCallback(() => {
    const previousElement = focusStackRef.current.pop()
    if (previousElement && document.body.contains(previousElement)) {
      previousElement.focus()
      trackAction('focus_popped', { elementTag: previousElement.tagName })
    }
  }, [trackAction])

  const trapFocus = useCallback((container: HTMLElement) => {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>
    
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault()
          lastElement.focus()
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault()
          firstElement.focus()
        }
      }
      if (e.key === 'Escape') {
        popFocus()
      }
    }

    container.addEventListener('keydown', handleKeyDown)
    firstElement?.focus()

    return () => {
      container.removeEventListener('keydown', handleKeyDown)
    }
  }, [popFocus])

  return {
    pushFocus,
    popFocus,
    trapFocus
  }
}

// Hook for screen reader announcements
export function useScreenReader() {
  const announcementRef = useRef<HTMLDivElement | null>(null)
  const { trackAction } = useMonitoring()

  useEffect(() => {
    // Create aria-live region for announcements
    const announcement = document.createElement('div')
    announcement.setAttribute('aria-live', 'polite')
    announcement.setAttribute('aria-atomic', 'true')
    announcement.style.position = 'absolute'
    announcement.style.left = '-10000px'
    announcement.style.width = '1px'
    announcement.style.height = '1px'
    announcement.style.overflow = 'hidden'
    
    document.body.appendChild(announcement)
    announcementRef.current = announcement

    return () => {
      if (document.body.contains(announcement)) {
        document.body.removeChild(announcement)
      }
    }
  }, [])

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (announcementRef.current) {
      announcementRef.current.setAttribute('aria-live', priority)
      announcementRef.current.textContent = message
      trackAction('screen_reader_announcement', { message, priority })
      
      // Clear after announcement
      setTimeout(() => {
        if (announcementRef.current) {
          announcementRef.current.textContent = ''
        }
      }, 100)
    }
  }, [trackAction])

  return { announce }
}

// Color contrast utilities
export const colorContrast = {
  // WCAG AA compliant color pairs
  highContrast: {
    primary: '#000000',
    secondary: '#333333',
    background: '#ffffff',
    surface: '#f8f9fa',
    text: '#000000',
    textSecondary: '#333333'
  },
  
  // Standard colors
  normal: {
    primary: '#2563eb',
    secondary: '#64748b',
    background: '#ffffff',
    surface: '#f8f9fa',
    text: '#1f2937',
    textSecondary: '#6b7280'
  },

  // Color blind friendly palette
  colorBlindFriendly: {
    primary: '#0073e6',
    secondary: '#cc6600',
    success: '#009900',
    warning: '#ff9900',
    danger: '#cc3300',
    info: '#6600cc'
  }
}

// Keyboard navigation utilities
export const keyboardNavigation = {
  // ARIA key codes
  keys: {
    ESCAPE: 'Escape',
    ENTER: 'Enter',
    SPACE: ' ',
    TAB: 'Tab',
    ARROW_UP: 'ArrowUp',
    ARROW_DOWN: 'ArrowDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight',
    HOME: 'Home',
    END: 'End',
    PAGE_UP: 'PageUp',
    PAGE_DOWN: 'PageDown'
  },

  // Focus visible styles
  focusRing: 'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
  
  // Skip link styles
  skipLink: 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-white px-4 py-2 rounded shadow-lg z-50'
}

// Motion utilities
export const motionUtils = {
  // Reduced motion variants
  reducedMotion: {
    transition: 'transition-none',
    animate: 'animate-none',
    transform: 'transform-none'
  },
  
  // Normal motion
  normalMotion: {
    transition: 'transition-all duration-200 ease-in-out',
    animate: 'animate-pulse',
    transform: 'transform hover:scale-105'
  }
}

// Text sizing utilities
export const textSizing = {
  large: {
    xs: 'text-base',
    sm: 'text-lg', 
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  },
  normal: {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base', 
    lg: 'text-lg',
    xl: 'text-xl'
  }
}

// Accessibility testing utilities
export const a11yTest = {
  // Check if element is focusable
  isFocusable: (element: HTMLElement): boolean => {
    const focusableElements = [
      'input', 'select', 'textarea', 'button', 'a'
    ]
    
    return focusableElements.includes(element.tagName.toLowerCase()) ||
           element.tabIndex >= 0
  },

  // Check color contrast ratio
  getContrastRatio: (foreground: string, background: string): number => {
    // Simplified contrast calculation
    // In a real implementation, you'd use a proper color contrast library
    const getLuminance = (color: string) => {
      // Remove # if present
      color = color.replace('#', '')
      
      // Convert to RGB
      const r = parseInt(color.substr(0, 2), 16) / 255
      const g = parseInt(color.substr(2, 2), 16) / 255
      const b = parseInt(color.substr(4, 2), 16) / 255
      
      // Calculate relative luminance
      const sRGB = [r, g, b].map(c => {
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
      })
      
      return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2]
    }

    const l1 = getLuminance(foreground)
    const l2 = getLuminance(background)
    
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  },

  // Check if contrast meets WCAG standards
  meetsWCAG: (foreground: string, background: string, level: 'AA' | 'AAA' = 'AA'): boolean => {
    const ratio = a11yTest.getContrastRatio(foreground, background)
    return level === 'AA' ? ratio >= 4.5 : ratio >= 7
  }
}