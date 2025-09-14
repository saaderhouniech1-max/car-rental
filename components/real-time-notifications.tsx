"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useRealTime, RealTimeEvent } from '@/lib/real-time'
import { useMonitoring } from '@/lib/monitoring'
import { 
  Bell, 
  BellRing, 
  Car, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Info,
  Zap,
  Clock,
  User,
  Settings,
  X,
  Volume2,
  VolumeX
} from 'lucide-react'
import { toast } from 'sonner'

interface Notification {
  id: string
  type: RealTimeEvent
  title: string
  message: string
  icon: any
  priority: 'low' | 'medium' | 'high' | 'critical'
  timestamp: Date
  read: boolean
  actions?: NotificationAction[]
  data?: any
}

interface NotificationAction {
  label: string
  action: () => void
  style?: 'primary' | 'secondary' | 'destructive'
}

interface NotificationSettings {
  enableSound: boolean
  enablePush: boolean
  enableToast: boolean
  quietHours: { start: string; end: string }
  categories: {
    bookings: boolean
    prices: boolean
    availability: boolean
    maintenance: boolean
    system: boolean
  }
}

export function RealTimeNotifications({ userId }: { userId?: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [settings, setSettings] = useState<NotificationSettings>({
    enableSound: true,
    enablePush: true,
    enableToast: true,
    quietHours: { start: '22:00', end: '07:00' },
    categories: {
      bookings: true,
      prices: true,
      availability: true,
      maintenance: true,
      system: true
    }
  })
  
  const { state, subscribe, connect } = useRealTime(userId)
  const { trackAction } = useMonitoring()

  useEffect(() => {
    if (userId) {
      connect(userId)
    }
  }, [userId, connect])

  // Subscribe to all notification events
  useEffect(() => {
    const eventHandlers: Array<[RealTimeEvent, (data: any) => void]> = [
      ['car_availability_changed', handleCarAvailabilityChange],
      ['price_updated', handlePriceUpdate],
      ['booking_confirmed', handleBookingConfirmed],
      ['booking_cancelled', handleBookingCancelled],
      ['maintenance_alert', handleMaintenanceAlert],
      ['user_message', handleUserMessage],
      ['system_notification', handleSystemNotification],
      ['ai_recommendation_updated', handleAIRecommendationUpdate],
      ['traffic_update', handleTrafficUpdate],
      ['weather_alert', handleWeatherAlert]
    ]

    const unsubscribers = eventHandlers.map(([event, handler]) => 
      subscribe(event, handler)
    )

    return () => {
      unsubscribers.forEach(unsubscribe => unsubscribe())
    }
  }, [subscribe])

  const handleCarAvailabilityChange = (data: any) => {
    if (!settings.categories.availability) return
    
    const notification: Notification = {
      id: `car-${data.carId}-${Date.now()}`,
      type: 'car_availability_changed',
      title: 'Car Availability Updated',
      message: `${data.carModel} is now ${data.available ? 'available' : 'unavailable'}`,
      icon: Car,
      priority: 'medium',
      timestamp: new Date(),
      read: false,
      actions: data.available ? [{
        label: 'Book Now',
        action: () => handleBookCar(data.carId),
        style: 'primary' as const
      }] : undefined,
      data
    }
    
    addNotification(notification)
  }

  const handlePriceUpdate = (data: any) => {
    if (!settings.categories.prices) return
    
    const priceDirection = data.oldPrice < data.newPrice ? 'increased' : 'decreased'
    const notification: Notification = {
      id: `price-${data.carId}-${Date.now()}`,
      type: 'price_updated',
      title: 'Price Alert',
      message: `${data.carModel} price ${priceDirection} to $${data.newPrice}/day`,
      icon: DollarSign,
      priority: priceDirection === 'decreased' ? 'high' : 'medium',
      timestamp: new Date(),
      read: false,
      actions: priceDirection === 'decreased' ? [{
        label: 'Book at New Price',
        action: () => handleBookCar(data.carId),
        style: 'primary' as const
      }] : undefined,
      data
    }
    
    addNotification(notification)
  }

  const handleBookingConfirmed = (data: any) => {
    if (!settings.categories.bookings) return
    
    const notification: Notification = {
      id: `booking-confirmed-${data.bookingId}`,
      type: 'booking_confirmed',
      title: 'Booking Confirmed!',
      message: `Your booking for ${data.carModel} has been confirmed`,
      icon: CheckCircle,
      priority: 'high',
      timestamp: new Date(),
      read: false,
      actions: [{
        label: 'View Details',
        action: () => handleViewBooking(data.bookingId),
        style: 'primary' as const
      }],
      data
    }
    
    addNotification(notification)
  }

  const handleBookingCancelled = (data: any) => {
    if (!settings.categories.bookings) return
    
    const notification: Notification = {
      id: `booking-cancelled-${data.bookingId}`,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `Your booking for ${data.carModel} has been cancelled`,
      icon: XCircle,
      priority: 'high',
      timestamp: new Date(),
      read: false,
      actions: [{
        label: 'Find Alternative',
        action: () => handleFindAlternative(data.carId),
        style: 'primary' as const
      }],
      data
    }
    
    addNotification(notification)
  }

  const handleMaintenanceAlert = (data: any) => {
    if (!settings.categories.maintenance) return
    
    const notification: Notification = {
      id: `maintenance-${data.carId}-${Date.now()}`,
      type: 'maintenance_alert',
      title: 'Maintenance Alert',
      message: `${data.carModel} requires ${data.maintenanceType}`,
      icon: AlertTriangle,
      priority: 'critical',
      timestamp: new Date(),
      read: false,
      data
    }
    
    addNotification(notification)
  }

  const handleUserMessage = (data: any) => {
    const notification: Notification = {
      id: `message-${Date.now()}`,
      type: 'user_message',
      title: `Message from ${data.senderName}`,
      message: data.message,
      icon: User,
      priority: 'medium',
      timestamp: new Date(),
      read: false,
      actions: [{
        label: 'Reply',
        action: () => handleReplyMessage(data.senderId),
        style: 'primary' as const
      }],
      data
    }
    
    addNotification(notification)
  }

  const handleSystemNotification = (data: any) => {
    if (!settings.categories.system) return
    
    const notification: Notification = {
      id: `system-${Date.now()}`,
      type: 'system_notification',
      title: data.title,
      message: data.message,
      icon: Info,
      priority: data.priority || 'medium',
      timestamp: new Date(),
      read: false,
      data
    }
    
    addNotification(notification)
  }

  const handleAIRecommendationUpdate = (data: any) => {
    const notification: Notification = {
      id: `ai-rec-${Date.now()}`,
      type: 'ai_recommendation_updated',
      title: 'New AI Recommendation',
      message: `We found ${data.count} new cars that match your preferences`,
      icon: Zap,
      priority: 'medium',
      timestamp: new Date(),
      read: false,
      actions: [{
        label: 'View Recommendations',
        action: () => handleViewRecommendations(),
        style: 'primary' as const
      }],
      data
    }
    
    addNotification(notification)
  }

  const handleTrafficUpdate = (data: any) => {
    const notification: Notification = {
      id: `traffic-${Date.now()}`,
      type: 'traffic_update',
      title: 'Traffic Update',
      message: `${data.severity} traffic on your route. Estimated delay: ${data.delay} minutes`,
      icon: AlertTriangle,
      priority: data.severity === 'Heavy' ? 'high' : 'medium',
      timestamp: new Date(),
      read: false,
      data
    }
    
    addNotification(notification)
  }

  const handleWeatherAlert = (data: any) => {
    const notification: Notification = {
      id: `weather-${Date.now()}`,
      type: 'weather_alert',
      title: 'Weather Alert',
      message: data.message,
      icon: AlertTriangle,
      priority: 'medium',
      timestamp: new Date(),
      read: false,
      data
    }
    
    addNotification(notification)
  }

  const addNotification = (notification: Notification) => {
    setNotifications(prev => [notification, ...prev.slice(0, 49)]) // Keep last 50
    
    // Show toast notification
    if (settings.enableToast) {
      showToastNotification(notification)
    }
    
    // Play sound
    if (settings.enableSound && !isQuietHours()) {
      playNotificationSound(notification.priority)
    }
    
    // Track notification
    trackAction('notification_received', {
      type: notification.type,
      priority: notification.priority
    })
  }

  const showToastNotification = (notification: Notification) => {
    const Icon = notification.icon
    
    toast(notification.title, {
      description: notification.message,
      icon: <Icon className="h-4 w-4" />,
      action: notification.actions?.[0] ? {
        label: notification.actions[0].label,
        onClick: notification.actions[0].action,
      } : undefined,
      duration: notification.priority === 'critical' ? 10000 : 5000,
    })
  }

  const playNotificationSound = (priority: string) => {
    // Play different sounds based on priority
    const audio = new Audio(
      priority === 'critical' 
        ? '/sounds/critical.mp3'
        : priority === 'high'
        ? '/sounds/high.mp3'
        : '/sounds/default.mp3'
    )
    audio.volume = 0.3
    audio.play().catch(() => {
      // Audio play failed, ignore
    })
  }

  const isQuietHours = () => {
    const now = new Date()
    const currentTime = now.getHours() * 100 + now.getMinutes()
    const start = parseInt(settings.quietHours.start.replace(':', ''))
    const end = parseInt(settings.quietHours.end.replace(':', ''))
    
    if (start > end) {
      // Quiet hours span midnight
      return currentTime >= start || currentTime <= end
    }
    return currentTime >= start && currentTime <= end
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
    trackAction('notification_read', { notificationId: id })
  }

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    )
    trackAction('notifications_mark_all_read')
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
    trackAction('notification_dismissed', { notificationId: id })
  }

  // Action handlers
  const handleBookCar = (carId: string) => {
    window.location.href = `/booking?carId=${carId}`
  }

  const handleViewBooking = (bookingId: string) => {
    window.location.href = `/orders?bookingId=${bookingId}`
  }

  const handleFindAlternative = (carId: string) => {
    window.location.href = `/cars?similar=${carId}`
  }

  const handleReplyMessage = (senderId: string) => {
    // Open chat or message interface
    console.log('Reply to:', senderId)
  }

  const handleViewRecommendations = () => {
    window.location.href = '/cars?view=recommendations'
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="relative">
      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="sm"
        className="relative p-2"
        onClick={() => setIsOpen(!isOpen)}
      >
        {state.connected ? (
          <BellRing className="h-5 w-5 text-green-600" />
        ) : (
          <Bell className="h-5 w-5 text-gray-600" />
        )}
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Notification Panel */}
      {isOpen && (
        <Card className="absolute right-0 top-full mt-2 w-96 max-h-96 overflow-hidden z-50 shadow-lg">
          <CardContent className="p-0">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold">Notifications</h3>
                <Badge variant="secondary">{unreadCount}</Badge>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                >
                  Mark all read
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Connection Status */}
            <div className={`flex items-center space-x-2 px-4 py-2 text-sm ${
              state.connected ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                state.connected ? 'bg-green-500' : 'bg-red-500'
              }`} />
              <span>
                {state.connected ? 'Connected - Live updates' : 'Disconnected - No live updates'}
              </span>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No notifications yet</p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const Icon = notification.icon
                  return (
                    <div
                      key={notification.id}
                      className={`p-4 border-b hover:bg-gray-50 cursor-pointer ${
                        !notification.read ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => !notification.read && markAsRead(notification.id)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-full ${
                          notification.priority === 'critical' ? 'bg-red-100 text-red-600' :
                          notification.priority === 'high' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium text-gray-900 truncate">
                              {notification.title}
                            </h4>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-gray-500">
                                {notification.timestamp.toLocaleTimeString()}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  removeNotification(notification.id)
                                }}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {notification.message}
                          </p>
                          {notification.actions && (
                            <div className="flex space-x-2 mt-2">
                              {notification.actions.map((action, index) => (
                                <Button
                                  key={index}
                                  size="sm"
                                  variant={action.style === 'primary' ? 'default' : 'outline'}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    action.action()
                                  }}
                                >
                                  {action.label}
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Settings Quick Access */}
            <div className="p-4 border-t bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSettings(prev => ({ ...prev, enableSound: !prev.enableSound }))}
                  >
                    {settings.enableSound ? (
                      <Volume2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-gray-600" />
                    )}
                  </Button>
                  <span className="text-sm text-gray-600">Sound</span>
                </div>
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}