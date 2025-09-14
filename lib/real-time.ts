"use client"

import { useEffect, useRef, useState, useCallback } from 'react'
import { logger, tracker } from './monitoring'

// Real-time event types
type RealTimeEvent = 
  | 'car_availability_changed'
  | 'price_updated'
  | 'booking_confirmed'
  | 'booking_cancelled'
  | 'maintenance_alert'
  | 'user_message'
  | 'system_notification'
  | 'ai_recommendation_updated'
  | 'traffic_update'
  | 'weather_alert'

interface RealTimeMessage {
  id: string
  type: RealTimeEvent
  data: any
  timestamp: string
  userId?: string
  priority: 'low' | 'medium' | 'high' | 'critical'
}

interface ConnectionConfig {
  url: string
  reconnectAttempts: number
  reconnectInterval: number
  heartbeatInterval: number
  enableLogging: boolean
}

interface WebSocketState {
  connected: boolean
  connecting: boolean
  error: string | null
  lastMessage: RealTimeMessage | null
  messageCount: number
}

class RealTimeService {
  private ws: WebSocket | null = null
  private config: ConnectionConfig
  private reconnectCount = 0
  private heartbeatTimer: NodeJS.Timeout | null = null
  private reconnectTimer: NodeJS.Timeout | null = null
  private listeners = new Map<RealTimeEvent, Set<(data: any) => void>>()
  private state: WebSocketState = {
    connected: false,
    connecting: false,
    error: null,
    lastMessage: null,
    messageCount: 0
  }
  private stateListeners = new Set<(state: WebSocketState) => void>()

  constructor(config: Partial<ConnectionConfig> = {}) {
    this.config = {
      url: config.url || (process.env.NODE_ENV === 'production' 
        ? 'wss://api.nas-laan-platform.com/ws' 
        : 'ws://localhost:8080/ws'),
      reconnectAttempts: config.reconnectAttempts || 5,
      reconnectInterval: config.reconnectInterval || 3000,
      heartbeatInterval: config.heartbeatInterval || 30000,
      enableLogging: config.enableLogging ?? true
    }
  }

  connect(userId?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve()
        return
      }

      this.updateState({ connecting: true, error: null })
      
      try {
        const wsUrl = userId ? `${this.config.url}?userId=${userId}` : this.config.url
        this.ws = new WebSocket(wsUrl)

        this.ws.onopen = () => {
          this.log('WebSocket connected')
          this.reconnectCount = 0
          this.updateState({ connected: true, connecting: false, error: null })
          this.startHeartbeat()
          
          tracker.action('websocket_connected', { userId })
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const message: RealTimeMessage = JSON.parse(event.data)
            this.handleMessage(message)
          } catch (error) {
            this.log('Failed to parse message:', error)
          }
        }

        this.ws.onclose = (event) => {
          this.log('WebSocket closed:', event.code, event.reason)
          this.updateState({ connected: false, connecting: false })
          this.stopHeartbeat()
          
          if (!event.wasClean && this.reconnectCount < this.config.reconnectAttempts) {
            this.scheduleReconnect()
          }
          
          tracker.action('websocket_closed', { 
            code: event.code, 
            reason: event.reason,
            userId 
          })
        }

        this.ws.onerror = (error) => {
          this.log('WebSocket error:', error)
          this.updateState({ 
            error: 'Connection failed', 
            connecting: false, 
            connected: false 
          })
          reject(new Error('WebSocket connection failed'))
        }

        // Connection timeout
        setTimeout(() => {
          if (this.ws?.readyState !== WebSocket.OPEN) {
            this.ws?.close()
            reject(new Error('Connection timeout'))
          }
        }, 10000)

      } catch (error) {
        this.updateState({ 
          error: 'Failed to create connection', 
          connecting: false 
        })
        reject(error)
      }
    })
  }

  disconnect() {
    this.log('Disconnecting WebSocket')
    this.stopHeartbeat()
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect')
      this.ws = null
    }
    
    this.updateState({ connected: false, connecting: false })
  }

  subscribe(event: RealTimeEvent, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
    
    return () => {
      this.listeners.get(event)?.delete(callback)
    }
  }

  send(type: RealTimeEvent, data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const message: Omit<RealTimeMessage, 'id' | 'timestamp'> = {
        type,
        data,
        priority: 'medium'
      }
      
      this.ws.send(JSON.stringify(message))
      this.log('Sent message:', type, data)
    } else {
      this.log('Cannot send message: WebSocket not connected')
    }
  }

  onStateChange(callback: (state: WebSocketState) => void) {
    this.stateListeners.add(callback)
    
    return () => {
      this.stateListeners.delete(callback)
    }
  }

  getState(): WebSocketState {
    return { ...this.state }
  }

  private handleMessage(message: RealTimeMessage) {
    this.log('Received message:', message.type, message.data)
    
    this.updateState({ 
      lastMessage: message,
      messageCount: this.state.messageCount + 1
    })
    
    // Notify listeners
    const eventListeners = this.listeners.get(message.type)
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(message.data)
        } catch (error) {
          this.log('Error in message handler:', error)
        }
      })
    }
    
    tracker.action('websocket_message_received', {
      type: message.type,
      priority: message.priority
    })
  }

  private updateState(updates: Partial<WebSocketState>) {
    this.state = { ...this.state, ...updates }
    this.stateListeners.forEach(callback => {
      try {
        callback(this.state)
      } catch (error) {
        this.log('Error in state listener:', error)
      }
    })
  }

  private startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, this.config.heartbeatInterval)
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return
    
    this.reconnectCount++
    const delay = this.config.reconnectInterval * Math.pow(2, this.reconnectCount - 1)
    
    this.log(`Scheduling reconnect attempt ${this.reconnectCount}/${this.config.reconnectAttempts} in ${delay}ms`)
    
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this.connect().catch(() => {
        // Reconnection failed, will be handled by onclose event
      })
    }, delay)
  }

  private log(...args: any[]) {
    if (this.config.enableLogging) {
      logger.debug('RealTimeService:', ...args)
    }
  }
}

// Global instance
const realTimeService = new RealTimeService()

// React Hook for real-time functionality
export function useRealTime(userId?: string) {
  const [state, setState] = useState<WebSocketState>(realTimeService.getState())
  const subscribersRef = useRef<Map<RealTimeEvent, () => void>>(new Map())

  useEffect(() => {
    // Subscribe to state changes
    const unsubscribeState = realTimeService.onStateChange(setState)

    // Auto-connect if userId is provided
    if (userId && !state.connected && !state.connecting) {
      realTimeService.connect(userId).catch(error => {
        logger.error('Failed to connect to real-time service:', error)
      })
    }

    return () => {
      unsubscribeState()
    }
  }, [userId, state.connected, state.connecting])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Unsubscribe all event listeners
      subscribersRef.current.forEach(unsubscribe => unsubscribe())
      subscribersRef.current.clear()
    }
  }, [])

  const connect = useCallback((userIdParam?: string) => {
    return realTimeService.connect(userIdParam || userId)
  }, [userId])

  const disconnect = useCallback(() => {
    realTimeService.disconnect()
  }, [])

  const subscribe = useCallback((event: RealTimeEvent, callback: (data: any) => void) => {
    const unsubscribe = realTimeService.subscribe(event, callback)
    subscribersRef.current.set(event, unsubscribe)
    return unsubscribe
  }, [])

  const send = useCallback((type: RealTimeEvent, data: any) => {
    realTimeService.send(type, data)
  }, [])

  return {
    state,
    connect,
    disconnect,
    subscribe,
    send
  }
}

// Specialized hooks for common use cases
export function useCarAvailability() {
  const { subscribe } = useRealTime()
  const [availableCars, setAvailableCars] = useState<any[]>([])

  useEffect(() => {
    return subscribe('car_availability_changed', (data) => {
      setAvailableCars(data.cars)
    })
  }, [subscribe])

  return availableCars
}

export function usePriceUpdates() {
  const { subscribe } = useRealTime()
  const [prices, setPrices] = useState<Record<string, number>>({})

  useEffect(() => {
    return subscribe('price_updated', (data) => {
      setPrices(prev => ({
        ...prev,
        [data.carId]: data.price
      }))
    })
  }, [subscribe])

  return prices
}

export function useBookingUpdates() {
  const { subscribe } = useRealTime()
  const [bookings, setBookings] = useState<any[]>([])

  useEffect(() => {
    const unsubscribeConfirmed = subscribe('booking_confirmed', (data) => {
      setBookings(prev => [...prev, data.booking])
    })

    const unsubscribeCancelled = subscribe('booking_cancelled', (data) => {
      setBookings(prev => prev.filter(b => b.id !== data.bookingId))
    })

    return () => {
      unsubscribeConfirmed()
      unsubscribeCancelled()
    }
  }, [subscribe])

  return bookings
}

// Export the service for direct use if needed
export { realTimeService }
export type { RealTimeEvent, RealTimeMessage, WebSocketState }