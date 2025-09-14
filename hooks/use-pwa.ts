"use client"

import { useState, useEffect, useCallback } from 'react'
import { useMonitoring } from '@/lib/monitoring'

// PWA Installation Hook
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const { trackAction } = useMonitoring()

  useEffect(() => {
    // Check if already installed
    const checkInstallStatus = () => {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true)
      } else if ((window.navigator as any).standalone === true) {
        setIsInstalled(true)
      }
    }

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsInstallable(true)
      trackAction('pwa_install_prompt_shown')
    }

    // Listen for app installed
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setIsInstallable(false)
      setDeferredPrompt(null)
      trackAction('pwa_app_installed')
    }

    checkInstallStatus()
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [trackAction])

  const installApp = useCallback(async () => {
    if (!deferredPrompt) return false

    try {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      
      trackAction('pwa_install_prompt_result', { outcome })
      
      if (outcome === 'accepted') {
        setIsInstallable(false)
        setDeferredPrompt(null)
        return true
      }
      return false
    } catch (error) {
      console.error('PWA installation failed:', error)
      trackAction('pwa_install_error', { error: error instanceof Error ? error.message : 'Unknown error' })
      return false
    }
  }, [deferredPrompt, trackAction])

  return {
    isInstallable,
    isInstalled,
    installApp
  }
}

// Service Worker Hook
export function useServiceWorker() {
  const [isSupported, setIsSupported] = useState(false)
  const [isRegistered, setIsRegistered] = useState(false)
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null)
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const { trackAction } = useMonitoring()

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      setIsSupported(true)
      registerServiceWorker()
    }
  }, [])

  const registerServiceWorker = async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js')
      setRegistration(reg)
      setIsRegistered(true)
      trackAction('service_worker_registered')

      // Listen for updates
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateAvailable(true)
              trackAction('service_worker_update_available')
            }
          })
        }
      })

      // Listen for controller change
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload()
      })

    } catch (error) {
      console.error('Service Worker registration failed:', error)
      trackAction('service_worker_registration_error', { error: error instanceof Error ? error.message : 'Unknown error' })
    }
  }

  const updateServiceWorker = useCallback(() => {
    if (registration?.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' })
      trackAction('service_worker_update_triggered')
    }
  }, [registration, trackAction])

  return {
    isSupported,
    isRegistered,
    updateAvailable,
    updateServiceWorker
  }
}

// Online Status Hook
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true)
  const [connectionType, setConnectionType] = useState<string>('unknown')
  const { trackAction } = useMonitoring()

  useEffect(() => {
    const updateOnlineStatus = () => {
      const online = navigator.onLine
      setIsOnline(online)
      
      // Get connection info if available
      const connection = (navigator as any).connection || 
                        (navigator as any).mozConnection || 
                        (navigator as any).webkitConnection
      
      if (connection) {
        setConnectionType(connection.effectiveType || connection.type || 'unknown')
      }

      trackAction('network_status_changed', { 
        isOnline: online,
        connectionType: connection?.effectiveType || 'unknown'
      })
    }

    updateOnlineStatus()
    
    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)

    // Listen for connection change if available
    const connection = (navigator as any).connection
    if (connection) {
      connection.addEventListener('change', updateOnlineStatus)
    }

    return () => {
      window.removeEventListener('online', updateOnlineStatus)
      window.removeEventListener('offline', updateOnlineStatus)
      if (connection) {
        connection.removeEventListener('change', updateOnlineStatus)
      }
    }
  }, [trackAction])

  return {
    isOnline,
    connectionType
  }
}

// Background Sync Hook
export function useBackgroundSync() {
  const [isSupported, setIsSupported] = useState(false)
  const { trackAction } = useMonitoring()

  useEffect(() => {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      setIsSupported(true)
    }
  }, [])

  const registerSync = useCallback(async (tag: string) => {
    if (!isSupported) return false

    try {
      const registration = await navigator.serviceWorker.ready
      await (registration as any).sync.register(tag)
      trackAction('background_sync_registered', { tag })
      return true
    } catch (error) {
      console.error('Background sync registration failed:', error)
      trackAction('background_sync_error', { tag, error: error instanceof Error ? error.message : 'Unknown error' })
      return false
    }
  }, [isSupported, trackAction])

  return {
    isSupported,
    registerSync
  }
}

// Push Notifications Hook
export function usePushNotifications() {
  const [isSupported, setIsSupported] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [subscription, setSubscription] = useState<PushSubscription | null>(null)
  const { trackAction } = useMonitoring()

  useEffect(() => {
    if ('Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window) {
      setIsSupported(true)
      setPermission(Notification.permission)
      getExistingSubscription()
    }
  }, [])

  const getExistingSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.ready
      const existingSubscription = await registration.pushManager.getSubscription()
      setSubscription(existingSubscription)
    } catch (error) {
      console.error('Failed to get existing subscription:', error)
    }
  }

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false

    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      trackAction('push_notification_permission_requested', { result })
      return result === 'granted'
    } catch (error) {
      console.error('Failed to request notification permission:', error)
      trackAction('push_notification_permission_error', { error: error instanceof Error ? error.message : 'Unknown error' })
      return false
    }
  }, [isSupported, trackAction])

  const subscribe = useCallback(async (vapidKey: string): Promise<PushSubscription | null> => {
    if (permission !== 'granted') return null

    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidKey
      })
      
      setSubscription(subscription)
      trackAction('push_notification_subscribed')
      return subscription
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error)
      trackAction('push_notification_subscribe_error', { error: error instanceof Error ? error.message : 'Unknown error' })
      return null
    }
  }, [permission, trackAction])

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!subscription) return false

    try {
      await subscription.unsubscribe()
      setSubscription(null)
      trackAction('push_notification_unsubscribed')
      return true
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error)
      trackAction('push_notification_unsubscribe_error', { error: error instanceof Error ? error.message : 'Unknown error' })
      return false
    }
  }, [subscription, trackAction])

  return {
    isSupported,
    permission,
    subscription,
    requestPermission,
    subscribe,
    unsubscribe
  }
}

// PWA Features Hook (combines all PWA functionality)
export function usePWA() {
  const install = usePWAInstall()
  const serviceWorker = useServiceWorker()
  const onlineStatus = useOnlineStatus()
  const backgroundSync = useBackgroundSync()
  const pushNotifications = usePushNotifications()

  const isPWASupported = serviceWorker.isSupported && 
                        ('BeforeInstallPromptEvent' in window || 
                         (window.navigator as any).standalone !== undefined)

  return {
    isPWASupported,
    install,
    serviceWorker,
    onlineStatus,
    backgroundSync,
    pushNotifications
  }
}