"use client"

import { ReactNode, useEffect } from 'react'
import { MobileNavigation, MobileFloatingActions } from './mobile-navigation'
import { PWAInstallPrompt, PWAStatusIndicator } from './pwa-install-prompt'
import { RealTimeNotifications } from './real-time-notifications'
import { usePWA } from '@/hooks/use-pwa'
import { useMonitoring } from '@/lib/monitoring'

interface MobileLayoutProps {
  children: ReactNode
  userId?: string
  showInstallPrompt?: boolean
  showFloatingActions?: boolean
}

export function MobileLayout({ 
  children, 
  userId,
  showInstallPrompt = true,
  showFloatingActions = true 
}: MobileLayoutProps) {
  const { 
    serviceWorker, 
    onlineStatus, 
    pushNotifications,
    install 
  } = usePWA()
  const { trackAction } = useMonitoring()

  useEffect(() => {
    // Track PWA usage
    trackAction('pwa_layout_mounted', {
      isServiceWorkerSupported: serviceWorker.isSupported,
      isOnline: onlineStatus.isOnline,
      connectionType: onlineStatus.connectionType,
      isInstalled: install.isInstalled
    })

    // Register for push notifications if supported and user is logged in
    if (userId && pushNotifications.isSupported && pushNotifications.permission === 'default') {
      // Auto-request notification permission after user interaction
      const handleFirstInteraction = () => {
        pushNotifications.requestPermission()
        document.removeEventListener('click', handleFirstInteraction)
        document.removeEventListener('touchstart', handleFirstInteraction)
      }
      
      document.addEventListener('click', handleFirstInteraction)
      document.addEventListener('touchstart', handleFirstInteraction)
      
      return () => {
        document.removeEventListener('click', handleFirstInteraction)
        document.removeEventListener('touchstart', handleFirstInteraction)
      }
    }
  }, [userId, serviceWorker.isSupported, onlineStatus, pushNotifications, install.isInstalled, trackAction])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header & Navigation */}\n      <MobileNavigation userId={userId} />
      
      {/* PWA Status Indicator */}
      <PWAStatusIndicator />
      
      {/* Real-time Notifications */}
      {userId && (
        <div className="hidden md:block">
          <RealTimeNotifications userId={userId} />
        </div>
      )}
      
      {/* Main Content */}
      <main className="pb-16 md:pb-0">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          {children}
        </div>
      </main>
      
      {/* PWA Install Prompt */}
      {showInstallPrompt && (
        <PWAInstallPrompt 
          position="bottom"
          showFeatures={true}
        />
      )}
      
      {/* Mobile Floating Actions */}
      {showFloatingActions && <MobileFloatingActions />}
      
      {/* Service Worker Update Notification */}
      {serviceWorker.updateAvailable && (
        <div className="fixed top-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-md">
          <div className="bg-blue-600 text-white p-4 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">App Update Available</h4>
                <p className="text-sm text-blue-100">
                  A new version is ready to install
                </p>
              </div>
              <button
                onClick={serviceWorker.updateServiceWorker}
                className="bg-white text-blue-600 px-3 py-1 rounded text-sm font-medium hover:bg-blue-50"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Mobile-specific components
export function MobileCard({ 
  children, 
  className = '',
  padding = true 
}: { 
  children: ReactNode
  className?: string
  padding?: boolean 
}) {
  return (
    <div className={`
      bg-white rounded-lg shadow-sm border border-gray-200
      ${padding ? 'p-4 md:p-6' : ''}
      ${className}
    `}>
      {children}
    </div>
  )
}

export function MobileSection({ 
  title, 
  children, 
  action,
  className = '' 
}: { 
  title: string
  children: ReactNode
  action?: ReactNode
  className?: string 
}) {
  return (
    <section className={`mb-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 md:text-xl">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

// Mobile-optimized grid layouts
export function MobileGrid({ 
  children, 
  columns = 'auto',
  gap = 4,
  className = '' 
}: { 
  children: ReactNode
  columns?: 'auto' | 1 | 2 | 3 | 4
  gap?: 2 | 4 | 6 | 8
  className?: string 
}) {
  const gridCols = {
    'auto': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
  }
  
  const gapClass = `gap-${gap}`
  
  return (
    <div className={`grid ${gridCols[columns]} ${gapClass} ${className}`}>
      {children}
    </div>
  )
}

// Mobile-friendly button groups
export function MobileButtonGroup({ 
  children,
  orientation = 'horizontal',
  className = '' 
}: { 
  children: ReactNode
  orientation?: 'horizontal' | 'vertical'
  className?: string 
}) {
  const orientationClass = orientation === 'horizontal' 
    ? 'flex flex-wrap gap-2 md:gap-3' 
    : 'flex flex-col space-y-2'
    
  return (
    <div className={`${orientationClass} ${className}`}>
      {children}
    </div>
  )
}

// Mobile swipe container
export function MobileSwipeContainer({ 
  children,
  className = '' 
}: { 
  children: ReactNode
  className?: string 
}) {
  return (
    <div className={`
      flex overflow-x-auto scrollbar-hide snap-x snap-mandatory
      space-x-4 pb-4 ${className}
    `}>
      {children}
    </div>
  )
}