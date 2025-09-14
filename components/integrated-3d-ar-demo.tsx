"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { ScrollReveal } from '@/components/scroll-reveal'
import { Car3DViewer } from '@/components/car-3d-viewer'
import { ARPreview } from '@/components/ar-preview'
import { use3DARIntegration } from '@/hooks/use-3d-ar-integration'
import {
  Zap, RefreshCw, Eye, Camera, Share2, Download, Settings, 
  Layers3, ScanLine, MousePointer, RotateCw, Move3D,
  Gauge, Clock, Wifi, Battery
} from 'lucide-react'

const demoCarData = [
  {
    name: "Tesla Model S Plaid",
    type: "Electric Luxury",
    colors: [
      { hex: "#1a1a1a", name: "Midnight Black", material: "Metallic" },
      { hex: "#ffffff", name: "Pearl White", material: "Pearl" },
      { hex: "#ff0000", name: "Red Multi-Coat", material: "Metallic" },
      { hex: "#0066cc", name: "Deep Blue", material: "Metallic" }
    ],
    features: ["Autopilot", "Ludicrous Mode", "Glass Roof", "Premium Audio"],
    specs: {
      acceleration: "1.99s 0-60mph",
      range: "405 miles",
      topSpeed: "200mph",
      power: "1020hp",
    },
    dimensions: { length: "4.97m", width: "1.96m", height: "1.44m" },
    arComplexity: "High",
    hotspots: [
      { x: 30, y: 40, feature: "Autopilot Cameras", description: "8 surround cameras for full self-driving" },
      { x: 60, y: 70, feature: "Performance Wheels", description: "21\" Arachnid wheels with performance tires" },
      { x: 80, y: 30, feature: "Glass Roof", description: "All-glass roof with UV protection" }
    ],
    model3d: { vertices: 125000, faces: 250000, textures: ["exterior", "interior", "wheels"] }
  },
  {
    name: "Porsche 911 Turbo S",
    type: "Sports Car",
    colors: [
      { hex: "#ffff00", name: "Racing Yellow", material: "Solid" },
      { hex: "#000000", name: "Jet Black", material: "Metallic" },
      { hex: "#ff6600", name: "Lava Orange", material: "Metallic" },
      { hex: "#cc0000", name: "Guards Red", material: "Solid" }
    ],
    features: ["Sport Chrono", "PASM", "Ceramic Brakes", "Sport Exhaust"],
    specs: {
      acceleration: "2.6s 0-60mph",
      range: "N/A",
      topSpeed: "205mph",
      power: "640hp",
    },
    dimensions: { length: "4.69m", width: "1.94m", height: "1.30m" },
    arComplexity: "Medium",
    hotspots: [
      { x: 25, y: 65, feature: "Turbo Engine", description: "Twin-turbocharged 3.8L flat-six engine" },
      { x: 70, y: 75, feature: "PCCB Brakes", description: "Porsche Ceramic Composite Brakes" },
      { x: 45, y: 25, feature: "Active Spoiler", description: "Adaptive rear spoiler for optimal aerodynamics" }
    ],
    model3d: { vertices: 180000, faces: 360000, textures: ["exterior", "interior", "engine"] }
  }
]

export function Integrated3DARDemo() {
  const integration = use3DARIntegration(demoCarData)
  const [demoMode, setDemoMode] = useState<'split' | 'fullscreen' | 'comparison'>('split')
  const [integrationEvents, setIntegrationEvents] = useState<any[]>([])

  // Subscribe to integration events for demo purposes
  useEffect(() => {
    const unsubscribe = integration.subscribeToIntegrationEvents((event) => {
      setIntegrationEvents(prev => [
        { 
          ...event.detail, 
          type: event.type, 
          timestamp: new Date().toLocaleTimeString() 
        },
        ...prev.slice(0, 9) // Keep last 10 events
      ])
    })

    return unsubscribe
  }, [integration])

  const handleDemo = (action: string) => {
    switch (action) {
      case 'sync-demo':
        integration.handleCrossViewerGesture('rotate', { deltaX: 45, deltaY: 15 })
        setTimeout(() => {
          integration.handleCrossViewerGesture('pinch', { delta: 20 })
        }, 1000)
        break
      
      case 'car-tour':
        const cars = [0, 1, 0]
        cars.forEach((carIndex, i) => {
          setTimeout(() => {
            integration.selectCar(carIndex)
            setTimeout(() => {
              integration.selectColor((i + 1) % demoCarData[carIndex].colors.length)
            }, 500)
          }, i * 2000)
        })
        break
      
      case 'ar-transition':
        integration.activateAR(true)
        setTimeout(() => {
          integration.handleCrossViewerGesture('reset', {})
        }, 2000)
        break

      case 'export-config':
        const config = integration.exportViewerConfiguration()
        console.log('Exported Configuration:', config)
        navigator.clipboard?.writeText(JSON.stringify(config, null, 2))
        break
    }
  }

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <ScrollReveal className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full px-6 py-3 mb-6">
            <Layers3 className="h-5 w-5 text-cyan-400 animate-spin-slow" />
            <span className="text-cyan-400 font-medium">Integrated 3D/AR Experience</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Next-Gen Car Visualization
          </h1>
          <p className="text-xl text-white/80 max-w-4xl mx-auto">
            Experience seamless integration between 3D visualization and augmented reality with real-time synchronization, 
            cross-platform gestures, and advanced measurement tools.
          </p>
        </ScrollReveal>

        {/* Integration Controls */}
        <ScrollReveal delay={100} className="mb-8">
          <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Integration Controls
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Demo Controls */}
                <div className="space-y-3">
                  <h4 className="text-white/80 font-medium">Demo Actions</h4>
                  <div className="space-y-2">
                    <Button 
                      onClick={() => handleDemo('sync-demo')}
                      className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                      size="sm"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Sync Demo
                    </Button>
                    <Button 
                      onClick={() => handleDemo('car-tour')}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      size="sm"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Car Tour
                    </Button>
                    <Button 
                      onClick={() => handleDemo('ar-transition')}
                      className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white"
                      size="sm"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      AR Transition
                    </Button>
                  </div>
                </div>

                {/* Integration Settings */}
                <div className="space-y-3">
                  <h4 className="text-white/80 font-medium">Sync Settings</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-white/70 text-sm">Camera Sync</span>
                      <Switch 
                        checked={integration.integrationSettings.syncCameraPositions}
                        onCheckedChange={(checked) => 
                          integration.setIntegrationSettings(prev => ({ 
                            ...prev, 
                            syncCameraPositions: checked 
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70 text-sm">Color Transfer</span>
                      <Switch 
                        checked={integration.integrationSettings.transferColorSelection}
                        onCheckedChange={(checked) => 
                          integration.setIntegrationSettings(prev => ({ 
                            ...prev, 
                            transferColorSelection: checked 
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70 text-sm">Zoom Sync</span>
                      <Switch 
                        checked={integration.integrationSettings.syncZoomLevels}
                        onCheckedChange={(checked) => 
                          integration.setIntegrationSettings(prev => ({ 
                            ...prev, 
                            syncZoomLevels: checked 
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Status Display */}
                <div className="space-y-3">
                  <h4 className="text-white/80 font-medium">Live Status</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-white/5 rounded">
                      <span className="text-white/70 text-sm">Selected Car</span>
                      <Badge className="bg-cyan-500/20 text-cyan-300">
                        {integration.selectedCar?.name.split(' ').slice(-2).join(' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white/5 rounded">
                      <span className="text-white/70 text-sm">Color</span>
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-4 h-4 rounded-full border border-white/30"
                          style={{ backgroundColor: integration.selectedColor?.hex }}
                        ></div>
                        <span className="text-white/70 text-xs">{integration.selectedColor?.name}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white/5 rounded">
                      <span className="text-white/70 text-sm">AR Status</span>
                      <Badge className={integration.isARActive ? 
                        "bg-green-500/20 text-green-300" : 
                        "bg-gray-500/20 text-gray-300"
                      }>
                        {integration.isARActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Main Visualization Area */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* 3D Viewer */}
          <div className="xl:col-span-2">
            <ScrollReveal delay={200}>
              <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Layers3 className="h-5 w-5 mr-2" />
                    3D Viewer
                    <Badge className="ml-2 bg-blue-500/20 text-blue-300">Enhanced</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="min-h-[400px]">
                    <Car3DViewer />
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>

          {/* AR Preview */}
          <div className="xl:col-span-2">
            <ScrollReveal delay={300}>
              <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <ScanLine className="h-5 w-5 mr-2" />
                    AR Preview
                    <Badge className="ml-2 bg-pink-500/20 text-pink-300">Advanced</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="min-h-[400px]">
                    <ARPreview />
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>

        {/* Integration Analytics */}
        <ScrollReveal delay={400} className="mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Event Log */}
            <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Zap className="h-5 w-5 mr-2" />
                  Integration Events
                  <Badge className="ml-2 bg-yellow-500/20 text-yellow-300">Live</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {integrationEvents.length === 0 ? (
                    <p className="text-white/60 text-center py-8">
                      Interact with the viewers to see integration events...
                    </p>
                  ) : (
                    integrationEvents.map((event, index) => (
                      <div 
                        key={index} 
                        className="p-3 bg-white/5 rounded-lg border-l-2 border-cyan-400"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-cyan-300 text-sm font-medium">
                            {event.type}
                          </span>
                          <span className="text-white/60 text-xs">
                            {event.timestamp}
                          </span>
                        </div>
                        <p className="text-white/70 text-xs">
                          {JSON.stringify(event).slice(0, 100)}...
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Gauge className="h-5 w-5 mr-2" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <Gauge className="h-8 w-8 text-green-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-400">60</div>
                    <div className="text-white/60 text-sm">FPS</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <Clock className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-400">16.7</div>
                    <div className="text-white/60 text-sm">ms/frame</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <Wifi className="h-8 w-8 text-cyan-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-cyan-400">98%</div>
                    <div className="text-white/60 text-sm">Sync Rate</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <Battery className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-400">Low</div>
                    <div className="text-white/60 text-sm">CPU Usage</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollReveal>

        {/* Feature Highlights */}
        <ScrollReveal delay={500} className="mt-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: RefreshCw,
                title: "Real-time Sync",
                description: "Camera positions, zoom levels, and color selections synchronize instantly between 3D and AR views",
                color: "from-cyan-500 to-blue-500"
              },
              {
                icon: MousePointer,
                title: "Cross-Platform Gestures", 
                description: "Gestures and interactions in one viewer automatically affect the other for seamless control",
                color: "from-purple-500 to-pink-500"
              },
              {
                icon: Share2,
                title: "State Management",
                description: "Export and import viewer configurations, with event-driven architecture for extensibility",
                color: "from-green-500 to-teal-500"
              }
            ].map((feature, index) => (
              <Card key={index} className="bg-white/5 backdrop-blur-xl border border-white/10">
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mx-auto mb-4`}>
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-white/70 text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}