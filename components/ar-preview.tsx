"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { ScrollReveal } from "@/components/scroll-reveal"
import { 
  Camera, Eye, Smartphone, Scan, RotateCcw, ZoomIn, Maximize, Share, Download, Play,
  Ruler, Crosshair, Grid3X3, Volume2, Wifi, Battery, Clock, MapPin, Compass,
  Hand, Move, RotateCw, Square, Circle, Minus, Plus, Settings2, Gauge, Car
} from "lucide-react"

export function ARPreview() {
  const [isARActive, setIsARActive] = useState(false)
  const [selectedCar, setSelectedCar] = useState("Tesla Model S")
  const [arMode, setArMode] = useState("preview")
  const [measurementMode, setMeasurementMode] = useState(false)
  const [measurements, setMeasurements] = useState<{x: number, y: number, width?: number, height?: number, distance?: number}[]>([])
  const [arSettings, setArSettings] = useState({
    transparency: 80,
    scale: 100,
    brightness: 70,
    contrast: 90,
    showGrid: true,
    showCompass: true,
    enableSounds: true
  })
  const [deviceStatus, setDeviceStatus] = useState({
    camera: 'active',
    gps: 'locked',
    gyroscope: 'calibrated',
    battery: 85,
    signal: 4
  })
  const [arTracking, setArTracking] = useState({
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    confidence: 98,
    anchored: true
  })
  const arViewerRef = useRef<HTMLDivElement>(null)
  const [gestureControls, setGestureControls] = useState({
    pinchToZoom: true,
    swipeToRotate: true,
    tapToPlace: true,
    doubleTapInfo: true
  })

  const arFeatures = [
    { name: "360° View", icon: RotateCcw, description: "Rotate and inspect from every angle" },
    { name: "Real Scale", icon: ZoomIn, description: "See actual size in your space" },
    { name: "Interior Tour", icon: Eye, description: "Explore cabin and features" },
    { name: "Color Options", icon: Scan, description: "Try different paint colors" },
  ]

  const availableCars = [
    { 
      name: "Tesla Model S", 
      type: "Electric Luxury", 
      color: "Pearl White",
      dimensions: { length: "4.97m", width: "1.96m", height: "1.44m" },
      arComplexity: "High",
      features: ["360° Cameras", "Autopilot Sensors", "Glass Roof"]
    },
    { 
      name: "BMW i8", 
      type: "Hybrid Sports", 
      color: "Sophisto Grey",
      dimensions: { length: "4.69m", width: "1.94m", height: "1.30m" },
      arComplexity: "Medium",
      features: ["Butterfly Doors", "Laser Headlights", "Carbon Body"]
    },
    { 
      name: "Mercedes EQS", 
      type: "Electric Executive", 
      color: "Obsidian Black",
      dimensions: { length: "5.22m", width: "1.93m", height: "1.51m" },
      arComplexity: "High",
      features: ["Hyperscreen", "Air Suspension", "Digital Lights"]
    },
    { 
      name: "Porsche Taycan", 
      type: "Electric Sports", 
      color: "Racing Yellow",
      dimensions: { length: "4.96m", width: "1.97m", height: "1.38m" },
      arComplexity: "Medium",
      features: ["Sport Design", "Matrix LED", "Performance Battery"]
    },
  ]

  // Advanced AR Functions
  const handleARMeasurement = useCallback((x: number, y: number) => {
    if (!measurementMode) return
    
    const newMeasurement = {
      x: (x / (arViewerRef.current?.offsetWidth || 1)) * 100,
      y: (y / (arViewerRef.current?.offsetHeight || 1)) * 100,
      distance: Math.random() * 5 + 1 // Simulated distance in meters
    }
    
    setMeasurements(prev => [...prev, newMeasurement])
  }, [measurementMode])

  const clearMeasurements = useCallback(() => {
    setMeasurements([])
  }, [])

  const toggleARMode = useCallback(() => {
    setIsARActive(prev => {
      const newState = !prev
      if (newState) {
        // Simulate AR initialization
        setTimeout(() => {
          setArTracking(prev => ({ ...prev, confidence: 98, anchored: true }))
        }, 2000)
      } else {
        setMeasurements([])
        setMeasurementMode(false)
      }
      return newState
    })
  }, [])

  const simulateGestureControl = useCallback((gesture: string) => {
    switch (gesture) {
      case 'pinch':
        setArSettings(prev => ({ ...prev, scale: Math.max(50, Math.min(200, prev.scale + 10)) }))
        break
      case 'rotate':
        setArTracking(prev => ({ ...prev, rotation: { ...prev.rotation, y: (prev.rotation.y + 15) % 360 } }))
        break
      case 'move':
        setArTracking(prev => ({ 
          ...prev, 
          position: { 
            x: prev.position.x + (Math.random() - 0.5) * 0.1,
            y: prev.position.y,
            z: prev.position.z + (Math.random() - 0.5) * 0.1
          }
        }))
        break
    }
  }, [])

  // AR Performance Monitoring
  useEffect(() => {
    if (!isARActive) return
    
    const interval = setInterval(() => {
      // Simulate AR tracking updates
      setArTracking(prev => ({
        ...prev,
        confidence: Math.max(85, Math.min(100, prev.confidence + (Math.random() - 0.5) * 5)),
        position: {
          x: prev.position.x + (Math.random() - 0.5) * 0.02,
          y: prev.position.y + (Math.random() - 0.5) * 0.01,
          z: prev.position.z + (Math.random() - 0.5) * 0.02
        }
      }))
    }, 100)
    
    return () => clearInterval(interval)
  }, [isARActive])

  const selectedCarData = availableCars.find(car => car.name === selectedCar) || availableCars[0]

  return (
    <section className="relative z-10 py-20">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-pink-500/20 to-orange-500/20 rounded-full px-6 py-3 mb-6">
            <Camera className="h-5 w-5 text-pink-400 animate-pulse" />
            <span className="text-pink-400 font-medium">Augmented Reality Engine</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent">
            AR Vehicle Preview
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Experience cars in your real environment with cutting-edge augmented reality technology
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Enhanced AR Controls */}
          <ScrollReveal>
            <Card className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Smartphone className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">AR Control Center</h3>
                    <p className="text-white/60 text-sm">Advanced AR Configuration</p>
                  </div>
                </div>

                <Tabs defaultValue="cars" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-white/10">
                    <TabsTrigger value="cars" className="text-white data-[state=active]:bg-white/20">Cars</TabsTrigger>
                    <TabsTrigger value="settings" className="text-white data-[state=active]:bg-white/20">Settings</TabsTrigger>
                    <TabsTrigger value="tools" className="text-white data-[state=active]:bg-white/20">Tools</TabsTrigger>
                  </TabsList>

                  <TabsContent value="cars" className="mt-4">

                    {/* Enhanced Car Selection */}
                    <div className="space-y-3">
                      <h4 className="text-white font-medium flex items-center">
                        <Car className="h-4 w-4 mr-2" />
                        Vehicle Selection
                      </h4>
                      {availableCars.map((car) => (
                        <div
                          key={car.name}
                          onClick={() => setSelectedCar(car.name)}
                          className={`p-4 rounded-xl cursor-pointer transition-all duration-300 ${
                            selectedCar === car.name
                              ? "bg-gradient-to-r from-pink-500/30 to-orange-500/30 border-2 border-pink-400 shadow-lg"
                              : "bg-white/5 hover:bg-white/10 border border-white/10"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="text-white font-semibold text-sm">{car.name}</p>
                              <p className="text-white/70 text-xs">{car.type}</p>
                            </div>
                            <Badge className={`text-xs ${
                              car.arComplexity === 'High' ? 'bg-red-500/20 text-red-300' :
                              car.arComplexity === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' :
                              'bg-green-500/20 text-green-300'
                            }`}>
                              {car.arComplexity} AR
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2 text-xs text-white/60 mb-2">
                            <div>L: {car.dimensions.length}</div>
                            <div>W: {car.dimensions.width}</div>
                            <div>H: {car.dimensions.height}</div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {car.features.slice(0, 2).map((feature, idx) => (
                              <div key={idx} className="px-2 py-1 bg-white/10 rounded text-xs text-white/80">
                                {feature}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="mt-4 space-y-4">
                    {/* AR Quality Settings */}
                    <div className="space-y-3">
                      <h4 className="text-white font-medium flex items-center">
                        <Settings2 className="h-4 w-4 mr-2" />
                        AR Settings
                      </h4>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="text-white/80 text-sm flex items-center mb-2">
                            Transparency: {arSettings.transparency}%
                          </label>
                          <Slider
                            value={[arSettings.transparency]}
                            onValueChange={([value]) => setArSettings(prev => ({ ...prev, transparency: value }))}
                            max={100}
                            min={0}
                            step={5}
                            className="w-full"
                          />
                        </div>
                        
                        <div>
                          <label className="text-white/80 text-sm flex items-center mb-2">
                            Scale: {arSettings.scale}%
                          </label>
                          <Slider
                            value={[arSettings.scale]}
                            onValueChange={([value]) => setArSettings(prev => ({ ...prev, scale: value }))}
                            max={200}
                            min={25}
                            step={5}
                            className="w-full"
                          />
                        </div>
                        
                        <div>
                          <label className="text-white/80 text-sm flex items-center mb-2">
                            Brightness: {arSettings.brightness}%
                          </label>
                          <Slider
                            value={[arSettings.brightness]}
                            onValueChange={([value]) => setArSettings(prev => ({ ...prev, brightness: value }))}
                            max={100}
                            min={20}
                            step={5}
                            className="w-full"
                          />
                        </div>
                      </div>
                      
                      {/* Toggle Settings */}
                      <div className="grid grid-cols-1 gap-3 pt-2">
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Grid3X3 className="h-4 w-4 text-white/60" />
                            <span className="text-white text-sm">Grid Overlay</span>
                          </div>
                          <Switch 
                            checked={arSettings.showGrid} 
                            onCheckedChange={(checked) => setArSettings(prev => ({ ...prev, showGrid: checked }))} 
                          />
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Compass className="h-4 w-4 text-white/60" />
                            <span className="text-white text-sm">Compass</span>
                          </div>
                          <Switch 
                            checked={arSettings.showCompass} 
                            onCheckedChange={(checked) => setArSettings(prev => ({ ...prev, showCompass: checked }))} 
                          />
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Volume2 className="h-4 w-4 text-white/60" />
                            <span className="text-white text-sm">Audio Feedback</span>
                          </div>
                          <Switch 
                            checked={arSettings.enableSounds} 
                            onCheckedChange={(checked) => setArSettings(prev => ({ ...prev, enableSounds: checked }))} 
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="tools" className="mt-4 space-y-4">
                    {/* Measurement Tools */}
                    <div className="space-y-3">
                      <h4 className="text-white font-medium flex items-center">
                        <Ruler className="h-4 w-4 mr-2" />
                        Measurement Tools
                      </h4>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <Button 
                          size="sm"
                          onClick={() => setMeasurementMode(!measurementMode)}
                          className={`${measurementMode ? 'bg-pink-500 hover:bg-pink-600' : 'bg-white/10 hover:bg-white/20'} text-white`}
                        >
                          <Crosshair className="h-4 w-4 mr-1" />
                          Measure
                        </Button>
                        
                        <Button 
                          size="sm"
                          onClick={clearMeasurements}
                          className="bg-white/10 hover:bg-white/20 text-white"
                        >
                          <Minus className="h-4 w-4 mr-1" />
                          Clear
                        </Button>
                      </div>
                      
                      {measurements.length > 0 && (
                        <div className="p-3 bg-white/5 rounded-lg">
                          <p className="text-white/80 text-sm mb-2">Measurements:</p>
                          {measurements.map((measurement, idx) => (
                            <div key={idx} className="text-xs text-white/60">
                              Point {idx + 1}: {measurement.distance?.toFixed(2)}m away
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {/* Gesture Controls */}
                    <div className="space-y-3">
                      <h4 className="text-white font-medium flex items-center">
                        <Hand className="h-4 w-4 mr-2" />
                        Gesture Controls
                      </h4>
                      
                      <div className="grid grid-cols-3 gap-2">
                        <Button 
                          size="sm"
                          onClick={() => simulateGestureControl('pinch')}
                          className="bg-white/10 hover:bg-white/20 text-white text-xs"
                        >
                          <Plus className="h-3 w-3" />
                          Zoom
                        </Button>
                        
                        <Button 
                          size="sm"
                          onClick={() => simulateGestureControl('rotate')}
                          className="bg-white/10 hover:bg-white/20 text-white text-xs"
                        >
                          <RotateCw className="h-3 w-3" />
                          Rotate
                        </Button>
                        
                        <Button 
                          size="sm"
                          onClick={() => simulateGestureControl('move')}
                          className="bg-white/10 hover:bg-white/20 text-white text-xs"
                        >
                          <Move className="h-3 w-3" />
                          Move
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                {/* AR Features */}
                <div className="mb-6">
                  <h4 className="text-white font-medium mb-3">AR Features</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {arFeatures.map((feature) => {
                      const Icon = feature.icon
                      return (
                        <div
                          key={feature.name}
                          className="p-3 bg-white/5 rounded-lg text-center hover:bg-white/10 transition-all cursor-pointer"
                        >
                          <Icon className="h-6 w-6 text-pink-400 mx-auto mb-2" />
                          <p className="text-white text-xs font-medium">{feature.name}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Enhanced AR Toggle */}
                <div className="mt-6">
                  <Button
                    onClick={toggleARMode}
                    className={`w-full py-4 rounded-xl transition-all duration-300 shadow-lg ${
                      isARActive
                        ? "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 animate-pulse"
                        : "bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600"
                    } text-white font-bold`}
                  >
                    {isARActive ? (
                      <>
                        <Eye className="mr-3 h-5 w-5" />
                        Exit AR Experience
                      </>
                    ) : (
                      <>
                        <Camera className="mr-3 h-5 w-5" />
                        Launch AR Preview
                      </>
                    )}
                  </Button>
                  
                  {/* Device Status Indicators */}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center space-x-2 p-2 bg-white/5 rounded">
                      <div className={`w-2 h-2 rounded-full ${
                        deviceStatus.camera === 'active' ? 'bg-green-400' : 'bg-red-400'
                      }`}></div>
                      <span className="text-white/70">Camera</span>
                    </div>
                    <div className="flex items-center space-x-2 p-2 bg-white/5 rounded">
                      <div className={`w-2 h-2 rounded-full ${
                        deviceStatus.gps === 'locked' ? 'bg-green-400' : 'bg-yellow-400'
                      }`}></div>
                      <span className="text-white/70">GPS</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* AR Viewport */}
          <div className="lg:col-span-2">
            <ScrollReveal delay={100}>
              <Card className="bg-black/30 backdrop-blur-xl border border-white/20">
                <CardContent className="p-0">
                  {/* AR Header */}
                  <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center space-x-4">
                      <Badge
                        className={`${
                          isARActive
                            ? "bg-gradient-to-r from-red-500 to-pink-500 animate-pulse"
                            : "bg-gradient-to-r from-pink-500 to-orange-500"
                        } text-white`}
                      >
                        {isARActive ? "AR Live" : "AR Ready"}
                      </Badge>
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-2 h-2 rounded-full ${isARActive ? "bg-red-400 animate-pulse" : "bg-green-400"}`}
                        ></div>
                        <span className="text-white/60 text-sm">{isARActive ? "Recording" : "Standby"}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white">
                        <Share className="h-4 w-4" />
                      </Button>
                      <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white">
                        <Maximize className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Enhanced AR Display */}
                  <div 
                    ref={arViewerRef}
                    className="relative h-[600px] bg-gradient-to-br from-slate-900 via-gray-900 to-black overflow-hidden"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect()
                      handleARMeasurement(e.clientX - rect.left, e.clientY - rect.top)
                    }}
                  >
                    {isARActive ? (
                      // Enhanced AR Active View
                      <div className="relative h-full">
                        {/* Realistic Camera Feed Simulation */}
                        <div className="absolute inset-0 bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900 opacity-90">
                          {/* Camera noise/grain effect */}
                          <div className="absolute inset-0 opacity-20" style={{
                            backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><filter id="noise"><feTurbulence baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/></filter></defs><rect width="100" height="100" filter="url(%23noise)" opacity="0.4"/></svg>')`
                          }}></div>
                        </div>

                        {/* Grid Overlay */}
                        {arSettings.showGrid && (
                          <div className="absolute inset-0 pointer-events-none opacity-30">
                            <div className="w-full h-full" style={{
                              backgroundImage: `
                                linear-gradient(rgba(0,255,255,0.3) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(0,255,255,0.3) 1px, transparent 1px)
                              `,
                              backgroundSize: '50px 50px'
                            }}></div>
                          </div>
                        )}

                        {/* 3D AR Car Model */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div 
                            className="relative transition-all duration-500"
                            style={{
                              transform: `
                                scale(${arSettings.scale / 100}) 
                                rotateX(${arTracking.rotation.x}deg) 
                                rotateY(${arTracking.rotation.y}deg)
                                translateX(${arTracking.position.x * 50}px)
                                translateZ(${arTracking.position.z * 50}px)
                              `,
                              opacity: arSettings.transparency / 100,
                              filter: `brightness(${arSettings.brightness}%) contrast(${arSettings.contrast}%)`
                            }}
                          >
                            {/* Advanced Car Hologram */}
                            <div className="relative w-80 h-48">
                              {/* Car Body with Holographic Effect */}
                              <div 
                                className="absolute inset-0 rounded-2xl border-2 border-cyan-400/60 shadow-2xl"
                                style={{
                                  background: `linear-gradient(135deg, 
                                    rgba(0, 255, 255, 0.1), 
                                    rgba(255, 0, 255, 0.05),
                                    rgba(0, 255, 255, 0.1)
                                  )`,
                                  backdropFilter: 'blur(2px)',
                                  boxShadow: '0 0 50px rgba(0, 255, 255, 0.3), inset 0 0 50px rgba(255, 0, 255, 0.1)'
                                }}
                              >
                                {/* Car Details */}
                                <div className="absolute top-4 left-6 w-6 h-8 bg-cyan-300/40 rounded border border-cyan-400"></div>
                                <div className="absolute top-4 right-6 w-6 h-8 bg-red-300/40 rounded border border-red-400"></div>
                                <div className="absolute bottom-4 left-8 w-12 h-12 bg-gray-800/60 rounded-full border-2 border-cyan-400"></div>
                                <div className="absolute bottom-4 right-8 w-12 h-12 bg-gray-800/60 rounded-full border-2 border-cyan-400"></div>
                                
                                {/* Holographic Windshield */}
                                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-24 h-16 bg-gradient-to-b from-cyan-200/20 to-blue-300/10 rounded-lg border border-cyan-400/50"></div>
                                
                                {/* Scanning Lines Effect */}
                                <div className="absolute inset-0 overflow-hidden rounded-2xl">
                                  <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" 
                                       style={{ top: '20%', animationDuration: '2s' }}></div>
                                  <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-pink-400 to-transparent animate-pulse" 
                                       style={{ top: '60%', animationDuration: '3s', animationDelay: '1s' }}></div>
                                </div>
                              </div>

                              {/* Car Information Hologram */}
                              <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 text-center">
                                <div className="bg-black/70 backdrop-blur-sm rounded-lg px-4 py-2 border border-cyan-400/50">
                                  <h3 className="text-lg font-bold text-cyan-400 mb-1">{selectedCarData.name}</h3>
                                  <p className="text-cyan-300 text-sm">{selectedCarData.type}</p>
                                  <div className="flex space-x-4 mt-2 text-xs text-white/80">
                                    <span>L: {selectedCarData.dimensions.length}</span>
                                    <span>W: {selectedCarData.dimensions.width}</span>
                                    <span>H: {selectedCarData.dimensions.height}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Advanced AR UI Elements */}
                        <div className="absolute top-4 left-4 space-y-2">
                          <div className="bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-400/30">
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4 text-cyan-400" />
                              <span className="text-white text-sm">Distance: {(arTracking.position.z * 5 + 2.5).toFixed(1)}m</span>
                            </div>
                          </div>
                          <div className="bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 border border-green-400/30">
                            <div className="flex items-center space-x-2">
                              <Gauge className="h-4 w-4 text-green-400" />
                              <span className="text-white text-sm">Scale: {arSettings.scale}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="absolute top-4 right-4 space-y-2">
                          <div className="bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 border border-green-400/30">
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full animate-pulse ${
                                arTracking.confidence > 95 ? 'bg-green-400' : 
                                arTracking.confidence > 85 ? 'bg-yellow-400' : 'bg-red-400'
                              }`}></div>
                              <span className="text-white text-sm">Tracking {arTracking.confidence}%</span>
                            </div>
                          </div>
                          <div className="bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-400/30">
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${
                                arTracking.anchored ? 'bg-cyan-400 animate-pulse' : 'bg-orange-400'
                              }`}></div>
                              <span className="text-white text-sm">{arTracking.anchored ? 'Anchored' : 'Searching'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Compass */}
                        {arSettings.showCompass && (
                          <div className="absolute bottom-4 left-4">
                            <div className="w-16 h-16 bg-black/80 backdrop-blur-sm rounded-full border border-white/30 flex items-center justify-center">
                              <Compass className="h-8 w-8 text-cyan-400" style={{ transform: `rotate(${arTracking.rotation.y}deg)` }} />
                            </div>
                          </div>
                        )}

                        {/* Measurement Points */}
                        {measurements.map((measurement, idx) => (
                          <div
                            key={idx}
                            className="absolute w-4 h-4 bg-yellow-400 rounded-full border-2 border-white animate-pulse cursor-pointer"
                            style={{ left: `${measurement.x}%`, top: `${measurement.y}%`, transform: 'translate(-50%, -50%)' }}
                            title={`Measurement ${idx + 1}: ${measurement.distance?.toFixed(2)}m`}
                          >
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                              {measurement.distance?.toFixed(2)}m
                            </div>
                          </div>
                        ))}

                        {/* AR Crosshair */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="relative">
                            <div className="w-12 h-12 border-2 border-cyan-400 rounded-full opacity-60 animate-ping"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-cyan-400 rounded-full"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-0.5 bg-cyan-400"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-0.5 h-8 bg-cyan-400"></div>
                          </div>
                        </div>

                        {/* Scanning Animation */}
                        <div className="absolute inset-0 pointer-events-none">
                          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse"></div>
                          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-pink-400 to-transparent animate-pulse" 
                               style={{ animationDelay: '1s' }}></div>
                          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-cyan-400 to-transparent animate-pulse" 
                               style={{ animationDelay: '0.5s' }}></div>
                          <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-pink-400 to-transparent animate-pulse" 
                               style={{ animationDelay: '1.5s' }}></div>
                        </div>

                        {/* Measurement Mode Indicator */}
                        {measurementMode && (
                          <div className="absolute bottom-4 right-4 bg-yellow-500/80 backdrop-blur-sm rounded-lg px-3 py-2 border border-yellow-400">
                            <div className="flex items-center space-x-2">
                              <Crosshair className="h-4 w-4 text-black" />
                              <span className="text-black text-sm font-medium">Tap to Measure</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      // Enhanced AR Standby View
                      <div className="h-full flex items-center justify-center">
                        <div className="text-center space-y-6">
                          <div className="relative mx-auto">
                            <div className="w-32 h-32 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full flex items-center justify-center shadow-2xl animate-pulse">
                              <Play className="h-16 w-16 text-white" />
                            </div>
                            <div className="absolute inset-0 w-32 h-32 border-4 border-cyan-400/30 rounded-full animate-ping"></div>
                          </div>
                          
                          <div>
                            <h3 className="text-3xl font-bold text-white mb-4">AR Engine Ready</h3>
                            <p className="text-white/70 mb-6 max-w-md">
                              Experience {selectedCarData.name} in augmented reality with advanced tracking and measurement tools
                            </p>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm text-white/60 max-w-sm mx-auto">
                              <div className="flex items-center space-x-2 p-3 bg-white/5 rounded-lg">
                                <Camera className="h-4 w-4 text-green-400" />
                                <span>4K Camera</span>
                              </div>
                              <div className="flex items-center space-x-2 p-3 bg-white/5 rounded-lg">
                                <Scan className="h-4 w-4 text-cyan-400" />
                                <span>SLAM Tracking</span>
                              </div>
                              <div className="flex items-center space-x-2 p-3 bg-white/5 rounded-lg">
                                <Ruler className="h-4 w-4 text-yellow-400" />
                                <span>AR Measurement</span>
                              </div>
                              <div className="flex items-center space-x-2 p-3 bg-white/5 rounded-lg">
                                <Hand className="h-4 w-4 text-pink-400" />
                                <span>Gesture Control</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Enhanced AR Footer */}
                  <div className="p-6 border-t border-white/10 bg-gradient-to-r from-black/20 to-gray-900/20">
                    <Tabs defaultValue="performance" className="w-full">
                      <TabsList className="grid w-full grid-cols-3 bg-white/10">
                        <TabsTrigger value="performance" className="text-white data-[state=active]:bg-white/20 text-xs">Performance</TabsTrigger>
                        <TabsTrigger value="device" className="text-white data-[state=active]:bg-white/20 text-xs">Device</TabsTrigger>
                        <TabsTrigger value="tracking" className="text-white data-[state=active]:bg-white/20 text-xs">Tracking</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="performance" className="mt-4">
                        <div className="grid grid-cols-4 gap-3 text-center">
                          <div className="p-3 bg-white/5 rounded-lg">
                            <div className="text-lg font-bold text-pink-400">4K</div>
                            <div className="text-white/60 text-xs">Resolution</div>
                          </div>
                          <div className="p-3 bg-white/5 rounded-lg">
                            <div className="text-lg font-bold text-orange-400">60fps</div>
                            <div className="text-white/60 text-xs">Frame Rate</div>
                          </div>
                          <div className="p-3 bg-white/5 rounded-lg">
                            <div className="text-lg font-bold text-purple-400">0.1s</div>
                            <div className="text-white/60 text-xs">Latency</div>
                          </div>
                          <div className="p-3 bg-white/5 rounded-lg">
                            <div className="text-lg font-bold text-green-400">{arTracking.confidence}%</div>
                            <div className="text-white/60 text-xs">Confidence</div>
                          </div>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="device" className="mt-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <Battery className="h-4 w-4 text-green-400" />
                              <span className="text-white text-sm">Battery</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Progress value={deviceStatus.battery} className="w-16 h-2" />
                              <span className="text-white/80 text-sm">{deviceStatus.battery}%</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <Wifi className="h-4 w-4 text-blue-400" />
                              <span className="text-white text-sm">Signal</span>
                            </div>
                            <div className="flex space-x-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <div 
                                  key={i}
                                  className={`w-2 h-4 rounded-sm ${
                                    i < deviceStatus.signal ? 'bg-blue-400' : 'bg-white/20'
                                  }`}
                                ></div>
                              ))}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4 text-cyan-400" />
                              <span className="text-white text-sm">Session Time</span>
                            </div>
                            <span className="text-white/80 text-sm">00:02:45</span>
                          </div>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="tracking" className="mt-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-white/5 rounded-lg">
                            <div className="text-sm text-white/60 mb-1">Position</div>
                            <div className="text-xs text-white font-mono">
                              X: {arTracking.position.x.toFixed(2)}<br/>
                              Y: {arTracking.position.y.toFixed(2)}<br/>
                              Z: {arTracking.position.z.toFixed(2)}
                            </div>
                          </div>
                          <div className="p-3 bg-white/5 rounded-lg">
                            <div className="text-sm text-white/60 mb-1">Rotation</div>
                            <div className="text-xs text-white font-mono">
                              X: {arTracking.rotation.x}°<br/>
                              Y: {arTracking.rotation.y}°<br/>
                              Z: {arTracking.rotation.z}°
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3 p-3 bg-white/5 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-white/60">Tracking Quality</span>
                            <span className={`text-sm font-medium ${
                              arTracking.confidence > 95 ? 'text-green-400' :
                              arTracking.confidence > 85 ? 'text-yellow-400' : 'text-red-400'
                            }`}>
                              {arTracking.confidence > 95 ? 'Excellent' :
                               arTracking.confidence > 85 ? 'Good' : 'Poor'}
                            </span>
                          </div>
                          <Progress value={arTracking.confidence} className="w-full h-2" />
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  )
}
