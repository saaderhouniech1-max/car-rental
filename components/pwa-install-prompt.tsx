"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { usePWAInstall, useOnlineStatus } from '@/hooks/use-pwa'
import { 
  Download, 
  Smartphone, 
  X, 
  Check, 
  Wifi, 
  WifiOff,
  Zap,
  Bell,
  Star
} from 'lucide-react'

interface PWAInstallPromptProps {
  onDismiss?: () => void
  showFeatures?: boolean
  position?: 'bottom' | 'top' | 'modal'
}

export function PWAInstallPrompt({ 
  onDismiss, 
  showFeatures = true,
  position = 'bottom'
}: PWAInstallPromptProps) {
  const { isInstallable, isInstalled, installApp } = usePWAInstall()
  const { isOnline, connectionType } = useOnlineStatus()
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)

  useEffect(() => {
    // Check if user has previously dismissed
    const dismissed = localStorage.getItem('pwa-install-dismissed')
    if (dismissed) {
      setIsDismissed(true)
      return
    }

    // Show prompt after delay if installable and not installed
    if (isInstallable && !isInstalled) {
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, 3000) // Show after 3 seconds

      return () => clearTimeout(timer)
    }
  }, [isInstallable, isInstalled])

  const handleInstall = async () => {
    setIsInstalling(true)
    const success = await installApp()
    setIsInstalling(false)
    
    if (success) {
      setIsVisible(false)
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    setIsDismissed(true)
    localStorage.setItem('pwa-install-dismissed', 'true')
    onDismiss?.()
  }

  // Don't show if dismissed, not installable, already installed, or offline
  if (isDismissed || !isInstallable || isInstalled || !isVisible) {
    return null
  }

  const positionClasses = {
    bottom: 'fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50',
    top: 'fixed top-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50',
    modal: 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4'
  }

  const features = [
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Instant loading and smooth performance'
    },
    {
      icon: WifiOff,
      title: 'Works Offline',
      description: 'Access your bookings without internet'
    },
    {
      icon: Bell,
      title: 'Push Notifications',
      description: 'Get real-time updates on your bookings'
    },
    {
      icon: Smartphone,
      title: 'Native Experience',
      description: 'Full-screen app with native feel'
    }
  ]

  return (
    <div className={positionClasses[position]}>
      <Card className="shadow-xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardContent className="p-6">
          {position === 'modal' && (
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Install NAS Laan App
              </h2>
            </div>
          )}

          <div className="flex items-start space-x-4">
            {position !== 'modal' && (
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <Smartphone className="h-6 w-6 text-white" />
              </div>
            )}
            
            <div className="flex-1">
              {position !== 'modal' && (
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="font-semibold text-gray-900">Install App</h3>
                  <Badge variant="secondary" className="text-xs">
                    Recommended
                  </Badge>
                </div>
              )}
              
              <p className="text-sm text-gray-600 mb-4">
                Get the full NAS Laan experience with our mobile app. 
                Faster loading, offline access, and push notifications.
              </p>

              {/* Connection Status */}
              <div className="flex items-center space-x-2 mb-4 text-xs">
                {isOnline ? (
                  <>
                    <Wifi className="h-3 w-3 text-green-500" />
                    <span className="text-green-600">
                      Online - {connectionType !== 'unknown' ? connectionType.toUpperCase() : 'Connected'}
                    </span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3 text-red-500" />
                    <span className="text-red-600">Offline</span>
                  </>
                )}
              </div>

              {/* Features Grid */}
              {showFeatures && (
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {features.map((feature, index) => {
                    const Icon = feature.icon
                    return (
                      <div key={index} className="flex items-start space-x-2">
                        <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                          <Icon className="h-3 w-3 text-blue-600" />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-gray-900">
                            {feature.title}
                          </div>
                          <div className="text-xs text-gray-500 leading-tight">
                            {feature.description}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <Button
                  onClick={handleInstall}
                  disabled={isInstalling}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  size="sm"
                >
                  {isInstalling ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Installing...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Install App
                    </>
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDismiss}
                  className="px-3"
                >
                  Later
                </Button>
              </div>

              {/* Benefits */}
              <div className="mt-3 text-xs text-gray-500 text-center">
                <div className="flex items-center justify-center space-x-4">
                  <span className="flex items-center">
                    <Check className="h-3 w-3 text-green-500 mr-1" />
                    No app store needed
                  </span>
                  <span className="flex items-center">
                    <Check className="h-3 w-3 text-green-500 mr-1" />
                    Always up-to-date
                  </span>
                </div>
              </div>
            </div>

            {position !== 'modal' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDismiss}
                className="p-1 h-6 w-6"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// PWA Status Indicator Component
export function PWAStatusIndicator() {
  const { isOnline, connectionType } = useOnlineStatus()
  const [showDetails, setShowDetails] = useState(false)

  return (
    <div className="fixed top-4 right-4 z-40">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowDetails(!showDetails)}
        className={`p-2 ${
          isOnline 
            ? 'bg-green-100 text-green-700 hover:bg-green-200' 
            : 'bg-red-100 text-red-700 hover:bg-red-200'
        }`}
      >
        {isOnline ? (
          <Wifi className="h-4 w-4" />
        ) : (
          <WifiOff className="h-4 w-4" />
        )}
      </Button>

      {showDetails && (
        <Card className="absolute top-full right-0 mt-2 w-64 shadow-lg">
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Connection</span>
                <Badge variant={isOnline ? 'default' : 'destructive'}>
                  {isOnline ? 'Online' : 'Offline'}
                </Badge>
              </div>
              
              {isOnline && connectionType !== 'unknown' && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Type</span>
                  <span className="text-sm font-medium">
                    {connectionType.toUpperCase()}
                  </span>
                </div>
              )}
              
              <div className="pt-2 border-t">
                <div className="text-xs text-gray-500">
                  {isOnline 
                    ? 'All features available' 
                    : 'Limited functionality - cached data only'
                  }
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}