"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

interface CarModel {
  name: string
  type: string
  colors: Array<{
    hex: string
    name: string
    material: string
  }>
  dimensions: {
    length: string
    width: string
    height: string
  }
  features: string[]
  specs: Record<string, string>
  hotspots?: Array<{
    x: number
    y: number
    feature: string
    description: string
  }>
  model3d?: {
    vertices: number
    faces: number
    textures: string[]
  }
  arComplexity?: string
}

interface ViewerState {
  selectedCar: number
  selectedColor: number
  viewMode: 'exterior' | 'interior'
  zoomLevel: number
  rotationSpeed: number
  isRotating: boolean
  cameraPosition: { x: number; y: number; z: number }
}

interface ARState {
  isActive: boolean
  settings: {
    transparency: number
    scale: number
    brightness: number
    contrast: number
    showGrid: boolean
    showCompass: boolean
    enableSounds: boolean
  }
  tracking: {
    position: { x: number; y: number; z: number }
    rotation: { x: number; y: number; z: number }
    confidence: number
    anchored: boolean
  }
  measurements: Array<{
    x: number
    y: number
    distance?: number
  }>
  measurementMode: boolean
}

export function use3DARIntegration(cars: CarModel[]) {
  // Shared state between 3D viewer and AR preview
  const [viewerState, setViewerState] = useState<ViewerState>({
    selectedCar: 0,
    selectedColor: 0,
    viewMode: 'exterior',
    zoomLevel: 50,
    rotationSpeed: 30,
    isRotating: true,
    cameraPosition: { x: 0, y: 0, z: 0 }
  })

  const [arState, setArState] = useState<ARState>({
    isActive: false,
    settings: {
      transparency: 80,
      scale: 100,
      brightness: 70,
      contrast: 90,
      showGrid: true,
      showCompass: true,
      enableSounds: true
    },
    tracking: {
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      confidence: 98,
      anchored: true
    },
    measurements: [],
    measurementMode: false
  })

  const [integrationSettings, setIntegrationSettings] = useState({
    syncCameraPositions: true,
    transferColorSelection: true,
    shareRotationState: true,
    syncZoomLevels: true,
    enableCrossViewerGestures: true
  })

  // Refs for cross-component communication
  const viewer3DRef = useRef<HTMLDivElement>(null)
  const arViewerRef = useRef<HTMLDivElement>(null)
  const integrationEventBus = useRef<EventTarget>(new EventTarget())

  // Sync functions
  const syncViewerToAR = useCallback(() => {
    if (!integrationSettings.syncCameraPositions) return

    setArState(prev => ({
      ...prev,
      tracking: {
        ...prev.tracking,
        position: viewerState.cameraPosition,
        rotation: {
          x: viewerState.cameraPosition.y * 0.5,
          y: viewerState.cameraPosition.x * 0.5,
          z: 0
        }
      },
      settings: {
        ...prev.settings,
        scale: integrationSettings.syncZoomLevels ? viewerState.zoomLevel : prev.settings.scale
      }
    }))
  }, [viewerState.cameraPosition, viewerState.zoomLevel, integrationSettings])

  const syncARToViewer = useCallback(() => {
    if (!integrationSettings.syncCameraPositions) return

    setViewerState(prev => ({
      ...prev,
      cameraPosition: arState.tracking.position,
      zoomLevel: integrationSettings.syncZoomLevels ? arState.settings.scale : prev.zoomLevel
    }))
  }, [arState.tracking.position, arState.settings.scale, integrationSettings])

  // Car selection sync
  const selectCar = useCallback((carIndex: number) => {
    setViewerState(prev => ({ ...prev, selectedCar: carIndex }))
    
    // Reset color selection when changing cars if not syncing
    if (!integrationSettings.transferColorSelection) {
      setViewerState(prev => ({ ...prev, selectedColor: 0 }))
    }

    // Emit event for other components
    integrationEventBus.current.dispatchEvent(new CustomEvent('carChanged', {
      detail: { carIndex, car: cars[carIndex] }
    }))
  }, [cars, integrationSettings.transferColorSelection])

  const selectColor = useCallback((colorIndex: number) => {
    setViewerState(prev => ({ ...prev, selectedColor: colorIndex }))
    
    // Emit event for color synchronization
    integrationEventBus.current.dispatchEvent(new CustomEvent('colorChanged', {
      detail: { colorIndex, color: cars[viewerState.selectedCar]?.colors[colorIndex] }
    }))
  }, [cars, viewerState.selectedCar])

  // AR activation with 3D viewer state transfer
  const activateAR = useCallback((activate: boolean) => {
    setArState(prev => ({ ...prev, isActive: activate }))
    
    if (activate) {
      // Transfer 3D viewer state to AR
      syncViewerToAR()
      
      // Pause 3D viewer rotation when AR is active
      if (integrationSettings.shareRotationState) {
        setViewerState(prev => ({ ...prev, isRotating: false }))
      }

      // Emit AR activation event
      integrationEventBus.current.dispatchEvent(new CustomEvent('arActivated', {
        detail: { 
          car: cars[viewerState.selectedCar],
          color: cars[viewerState.selectedCar]?.colors[viewerState.selectedColor],
          viewerState 
        }
      }))
    } else {
      // Clear AR measurements and reset tracking
      setArState(prev => ({
        ...prev,
        measurements: [],
        measurementMode: false,
        tracking: {
          ...prev.tracking,
          position: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0 }
        }
      }))

      // Resume 3D viewer rotation
      if (integrationSettings.shareRotationState) {
        setViewerState(prev => ({ ...prev, isRotating: true }))
      }

      integrationEventBus.current.dispatchEvent(new CustomEvent('arDeactivated'))
    }
  }, [cars, viewerState, integrationSettings, syncViewerToAR])

  // Cross-viewer gesture handling
  const handleCrossViewerGesture = useCallback((gesture: string, data: any) => {
    if (!integrationSettings.enableCrossViewerGestures) return

    switch (gesture) {
      case 'pinch':
        const newZoom = Math.max(10, Math.min(200, viewerState.zoomLevel + data.delta))
        setViewerState(prev => ({ ...prev, zoomLevel: newZoom }))
        
        if (arState.isActive && integrationSettings.syncZoomLevels) {
          setArState(prev => ({
            ...prev,
            settings: { ...prev.settings, scale: newZoom }
          }))
        }
        break

      case 'rotate':
        setViewerState(prev => ({
          ...prev,
          cameraPosition: {
            ...prev.cameraPosition,
            x: prev.cameraPosition.x + data.deltaX,
            y: prev.cameraPosition.y + data.deltaY
          }
        }))
        
        if (arState.isActive) {
          syncViewerToAR()
        }
        break

      case 'reset':
        setViewerState(prev => ({
          ...prev,
          cameraPosition: { x: 0, y: 0, z: 0 },
          zoomLevel: 50
        }))
        
        if (arState.isActive) {
          setArState(prev => ({
            ...prev,
            tracking: {
              ...prev.tracking,
              position: { x: 0, y: 0, z: 0 },
              rotation: { x: 0, y: 0, z: 0 }
            },
            settings: { ...prev.settings, scale: 50 }
          }))
        }
        break
    }

    // Emit gesture event
    integrationEventBus.current.dispatchEvent(new CustomEvent('crossViewerGesture', {
      detail: { gesture, data, timestamp: Date.now() }
    }))
  }, [viewerState, arState, integrationSettings, syncViewerToAR])

  // Data sharing helpers
  const getSharedCarData = useCallback(() => {
    const car = cars[viewerState.selectedCar]
    const color = car?.colors[viewerState.selectedColor]
    
    return {
      car,
      color,
      viewerState,
      arState,
      integrationSettings
    }
  }, [cars, viewerState, arState, integrationSettings])

  const exportViewerConfiguration = useCallback(() => {
    return {
      timestamp: Date.now(),
      viewerState,
      arState,
      integrationSettings,
      selectedCarData: getSharedCarData()
    }
  }, [viewerState, arState, integrationSettings, getSharedCarData])

  const importViewerConfiguration = useCallback((config: any) => {
    if (config.viewerState) {
      setViewerState(config.viewerState)
    }
    if (config.arState) {
      setArState(config.arState)
    }
    if (config.integrationSettings) {
      setIntegrationSettings(config.integrationSettings)
    }
  }, [])

  // Event subscription helper
  const subscribeToIntegrationEvents = useCallback((callback: (event: CustomEvent) => void) => {
    const eventTypes = ['carChanged', 'colorChanged', 'arActivated', 'arDeactivated', 'crossViewerGesture']
    
    eventTypes.forEach(eventType => {
      integrationEventBus.current.addEventListener(eventType, callback as EventListener)
    })
    
    return () => {
      eventTypes.forEach(eventType => {
        integrationEventBus.current.removeEventListener(eventType, callback as EventListener)
      })
    }
  }, [])

  // Auto-sync effect
  useEffect(() => {
    if (arState.isActive && integrationSettings.syncCameraPositions) {
      const syncInterval = setInterval(() => {
        syncViewerToAR()
      }, 100) // Sync every 100ms when AR is active
      
      return () => clearInterval(syncInterval)
    }
  }, [arState.isActive, integrationSettings.syncCameraPositions, syncViewerToAR])

  // Return all integration functions and state
  return {
    // State
    viewerState,
    arState,
    integrationSettings,
    
    // Car & Color Selection
    selectCar,
    selectColor,
    
    // Viewer State Updates
    setViewerState,
    setArState,
    setIntegrationSettings,
    
    // AR Control
    activateAR,
    
    // Gesture Handling
    handleCrossViewerGesture,
    
    // Data Sharing
    getSharedCarData,
    exportViewerConfiguration,
    importViewerConfiguration,
    
    // Event System
    subscribeToIntegrationEvents,
    integrationEventBus: integrationEventBus.current,
    
    // Sync Functions
    syncViewerToAR,
    syncARToViewer,
    
    // Refs
    viewer3DRef,
    arViewerRef,
    
    // Computed Values
    selectedCar: cars[viewerState.selectedCar],
    selectedColor: cars[viewerState.selectedCar]?.colors[viewerState.selectedColor],
    isARActive: arState.isActive
  }
}

export type Use3DARIntegrationReturn = ReturnType<typeof use3DARIntegration>