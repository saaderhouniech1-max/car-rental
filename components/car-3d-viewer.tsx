"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollReveal } from "@/components/scroll-reveal"
import { 
  RotateCcw, Eye, Palette, Settings, Play, Pause, Volume2, Maximize,
  Sun, Moon, Lightbulb, Camera, Download, Share2, Info, Gauge, Zap, Fuel, Navigation,
  ChevronLeft, ChevronRight, RotateCw, Move3D
} from "lucide-react"

// Three.js imports for 3D rendering
import * as THREE from 'three'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export function Car3DViewer() {
  const [selectedCar, setSelectedCar] = useState(0)
  const [isRotating, setIsRotating] = useState(true)
  const [viewMode, setViewMode] = useState("exterior")
  const [selectedColor, setSelectedColor] = useState(0)
  const [zoomLevel, setZoomLevel] = useState([50])
  const [rotationSpeed, setRotationSpeed] = useState([30])
  const [lighting, setLighting] = useState({ ambient: 60, directional: 80, shadows: true })
  const [showHotspots, setShowHotspots] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  
  const viewerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const carModelRef = useRef<THREE.Group | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const [performanceStats, setPerformanceStats] = useState<{ fps: number; renderTime: number; triangles: number }>({ fps: 60, renderTime: 16.7, triangles: 125000 })

  const cars = [
    {
      name: "Tesla Model S Plaid",
      type: "Electric Luxury",
      price: 150,
      model3d: {
        objPath: "/images/tesla-model-s-plaid-2023 3d/source/TeslaModelS.obj",
        texturePath: "/images/tesla-model-s-plaid-2023 3d/textures/TeslaModelS_Base_Color.png",
        scale: 0.8,
        position: { x: 0, y: -0.5, z: 0 },
        vertices: 125000,
        faces: 250000,
        textures: ["exterior", "interior", "wheels"]
      },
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
      hotspots: [
        { x: 30, y: 40, feature: "Autopilot Cameras", description: "8 surround cameras for full self-driving" },
        { x: 60, y: 70, feature: "Performance Wheels", description: "21\" Arachnid wheels with performance tires" },
        { x: 80, y: 30, feature: "Glass Roof", description: "All-glass roof with UV protection" }
      ]
    },
    {
      name: "BMW iX M60",
      type: "Electric SUV",
      price: 180,
      model3d: {
        objPath: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CarModel/glTF/CarModel.gltf",
        texturePath: null,
        scale: 1.2,
        position: { x: 0, y: -0.3, z: 0 },
        vertices: 150000,
        faces: 300000,
        textures: ["exterior", "interior", "wheels"]
      },
      colors: [
        { hex: "#2c3e50", name: "Phytonic Blue", material: "Metallic" },
        { hex: "#ecf0f1", name: "Alpine White", material: "Solid" },
        { hex: "#e74c3c", name: "Tanzanite Blue", material: "Metallic" },
        { hex: "#34495e", name: "Carbon Black", material: "Metallic" }
      ],
      features: ["iDrive 8", "Laser Lights", "Panoramic Roof", "Bowers & Wilkins"],
      specs: {
        acceleration: "3.8s 0-60mph",
        range: "324 miles",
        topSpeed: "180mph",
        power: "610hp",
      },
      hotspots: [
        { x: 25, y: 45, feature: "Laser Headlights", description: "Advanced laser light technology" },
        { x: 70, y: 75, feature: "iDrive 8", description: "Next-generation infotainment system" },
        { x: 45, y: 25, feature: "Panoramic Roof", description: "Large panoramic glass roof" }
      ]
    },
    {
      name: "Audi e-tron GT",
      type: "Electric Sports",
      price: 200,
      model3d: {
        objPath: "/images/audi-etron-gt.glb",
        texturePath: null,
        scale: 1.0,
        position: { x: 0, y: -0.4, z: 0 },
        vertices: 180000,
        faces: 360000,
        textures: ["exterior", "interior", "wheels"]
      },
      colors: [
        { hex: "#e67e22", name: "Daytona Gray", material: "Metallic" },
        { hex: "#f39c12", name: "Glacier White", material: "Solid" },
        { hex: "#8e44ad", name: "Tango Red", material: "Metallic" },
        { hex: "#2c3e50", name: "Mythos Black", material: "Metallic" }
      ],
      features: ["Virtual Cockpit", "Matrix LED", "Bang & Olufsen", "Quattro"],
      specs: {
        acceleration: "3.1s 0-60mph",
        range: "238 miles",
        topSpeed: "152mph",
        power: "522hp",
      },
      hotspots: [
        { x: 20, y: 50, feature: "Matrix LED", description: "Advanced matrix LED headlights" },
        { x: 65, y: 80, feature: "Virtual Cockpit", description: "12.3-inch digital instrument cluster" },
        { x: 40, y: 30, feature: "Quattro AWD", description: "All-wheel drive system" }
      ]
    }
  ]

  // Initialize Three.js scene
  const initializeScene = useCallback(() => {
    if (!canvasRef.current || !viewerRef.current) return

    // Check if we're in the browser environment
    if (typeof window === 'undefined' || typeof THREE === 'undefined') {
      return
    }

    const container = viewerRef.current
    const canvas = canvasRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    // Create scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a1a)
    sceneRef.current = scene

    // Create camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    camera.position.set(0, 2, 5)
    cameraRef.current = camera

    // Create renderer (guard against WebGL init failures)
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      })
    } catch (e) {
      setLoadError('WebGL initialization failed. Your browser may not support WebGL.')
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    rendererRef.current = renderer

    // Add OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.screenSpacePanning = false
    controls.minDistance = 2
    controls.maxDistance = 20
    controls.maxPolarAngle = Math.PI / 2
    controlsRef.current = controls

    // Add enhanced lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4)
    scene.add(ambientLight)

    // Main directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0)
    directionalLight.position.set(5, 10, 5)
    directionalLight.castShadow = true
    directionalLight.shadow.mapSize.width = 2048
    directionalLight.shadow.mapSize.height = 2048
    directionalLight.shadow.camera.near = 0.5
    directionalLight.shadow.camera.far = 50
    directionalLight.shadow.camera.left = -10
    directionalLight.shadow.camera.right = 10
    directionalLight.shadow.camera.top = 10
    directionalLight.shadow.camera.bottom = -10
    scene.add(directionalLight)

    // Fill light
    const fillLight = new THREE.DirectionalLight(0x87ceeb, 0.3)
    fillLight.position.set(-5, 5, -5)
    scene.add(fillLight)

    // Rim light
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.2)
    rimLight.position.set(0, 5, -10)
    scene.add(rimLight)

    // Add enhanced ground plane
    const groundGeometry = new THREE.PlaneGeometry(30, 30)
    const groundMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x1a1a1a,
      transparent: true,
      opacity: 0.8
    })
    const ground = new THREE.Mesh(groundGeometry, groundMaterial)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -1
    ground.receiveShadow = true
    scene.add(ground)

    // Add environment lighting (procedural, avoids missing texture 404s)
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envRT.texture
    pmremGenerator.dispose()

    // Load 3D model if available
    loadCarModel()

    // Start animation loop
    animate()
  }, [])

  // Load 3D car model
  const loadCarModel = useCallback(async () => {
    if (!sceneRef.current || !cars[selectedCar].model3d?.objPath) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setLoadError(null)

      // Remove existing model
      if (carModelRef.current) {
        sceneRef.current.remove(carModelRef.current)
        carModelRef.current = null
      }

      let model: THREE.Group | THREE.Scene
      const modelPath = cars[selectedCar].model3d.objPath

      // Check if it's a GLTF file
      if (modelPath.includes('.gltf') || modelPath.includes('.glb')) {
        const gltfLoader = new GLTFLoader()
        const gltf = await gltfLoader.loadAsync(modelPath)
        model = gltf.scene
      } else {
        // Load OBJ file
        const objLoader = new OBJLoader()
        model = await objLoader.loadAsync(modelPath)
        
        // Load texture if available
        if (cars[selectedCar].model3d.texturePath) {
          const textureLoader = new THREE.TextureLoader()
          const texture = await textureLoader.loadAsync(cars[selectedCar].model3d.texturePath)
          
          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.material = new THREE.MeshLambertMaterial({ 
                map: texture,
                transparent: true,
                opacity: 0.9
              })
            }
          })
        }
      }

      // Apply selected color to model materials (basic approach)
      const selectedPaintColor = cars[selectedCar].colors[selectedColor].hex

      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const material = Array.isArray(child.material) ? child.material[0] : child.material
          if (material && !material.map) {
            const meshPhysical = new THREE.MeshPhysicalMaterial({
              color: new THREE.Color(selectedPaintColor),
              metalness: 0.8,
              roughness: 0.3,
              envMapIntensity: 1.0,
              clearcoat: 1.0,
              clearcoatRoughness: 0.1
            })
            child.material = meshPhysical
          }
        }
      })

      // Scale and position the model
      model.scale.setScalar(cars[selectedCar].model3d.scale || 1.0)
      model.position.set(
        cars[selectedCar].model3d.position.x,
        cars[selectedCar].model3d.position.y,
        cars[selectedCar].model3d.position.z
      )

      // Enable shadows and improve materials
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true
          child.receiveShadow = true
          
          // Improve material quality
          if (child.material) {
            child.material.envMapIntensity = 1.0
            child.material.needsUpdate = true
          }
        }
      })

      sceneRef.current.add(model)
      carModelRef.current = model
      setIsLoading(false)

    } catch (error) {
      console.error('Error loading 3D model:', error)
      setLoadError('Failed to load 3D model')
      setIsLoading(false)
    }
  }, [selectedCar])

  // Animation loop
  const animate = useCallback(() => {
    if (!sceneRef.current || !rendererRef.current || !cameraRef.current) return

    // Check if we're in the browser environment
    if (typeof window === 'undefined' || typeof performance === 'undefined') {
      return
    }

    let frameCount = 0
    let startTime = performance.now()
    
    const updatePerformance = () => {
      frameCount++
      const currentTime = performance.now()
      const elapsed = currentTime - startTime
      
      if (elapsed >= 1000) {
        const fps = Math.round((frameCount * 1000) / elapsed)
        const renderTime = elapsed / frameCount
        
        setPerformanceStats(prev => ({
          ...prev,
          fps,
          renderTime: Math.round(renderTime * 100) / 100
        }))
        
        frameCount = 0
        startTime = currentTime
      }
      
      // Rotate car model
      if (carModelRef.current && isRotating) {
        carModelRef.current.rotation.y += (rotationSpeed[0] / 1000) * 0.016
      }

      // Update controls
      controlsRef.current?.update()

      // Render scene
      rendererRef.current?.render(sceneRef.current!, cameraRef.current!)
      
      animationRef.current = requestAnimationFrame(updatePerformance)
    }
    
    animationRef.current = requestAnimationFrame(updatePerformance)
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isRotating, rotationSpeed])

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (!viewerRef.current || !rendererRef.current || !cameraRef.current) return
      
      const container = viewerRef.current
      const width = container.clientWidth
      const height = container.clientHeight
      
      cameraRef.current.aspect = width / height
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(width, height)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Initialize scene on mount
  useEffect(() => {
    initializeScene()
  }, [initializeScene])

  // Reload model when car changes
  useEffect(() => {
    loadCarModel()
  }, [loadCarModel])

  // Update zoom by changing camera distance
  useEffect(() => {
    if (!cameraRef.current) return
    const zoom = zoomLevel[0] // 10 - 100
    const minDistance = 2
    const maxDistance = 10
    const t = (100 - zoom) / 90 // invert so higher zoom brings camera closer
    const distance = minDistance + t * (maxDistance - minDistance)
    cameraRef.current.position.z = distance
  }, [zoomLevel])

  // Cleanup Three.js resources on unmount
  useEffect(() => {
    return () => {
      try {
        if (animationRef.current) cancelAnimationFrame(animationRef.current)
        if (controlsRef.current) controlsRef.current.dispose()
        if (rendererRef.current) {
          rendererRef.current.dispose()
          rendererRef.current.forceContextLoss?.()
        }
        if (sceneRef.current) {
          sceneRef.current.traverse((obj) => {
            const mesh = obj as THREE.Mesh
            if (mesh.geometry) mesh.geometry.dispose()
            // @ts-ignore
            const mat = mesh.material
            if (mat) {
              if (Array.isArray(mat)) mat.forEach(m => m.dispose?.())
              else mat.dispose?.()
            }
          })
        }
      } catch {}
    }
  }, [])




  // Share functionality
  const shareModel = useCallback(() => {
    // Check if we're in the browser environment
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return
    }
    
    // Simulate model sharing
    navigator.share?.({
      title: `Check out this ${cars[selectedCar].name}!`,
      text: `Interactive 3D model of ${cars[selectedCar].name}`,
      url: window.location.href
    })
  }, [selectedCar])

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Car Selection */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">3D Fleet Gallery</h3>
        {cars.map((car, index) => (
          <ScrollReveal key={car.name} delay={index * 100}>
            <Card
              className={`cursor-pointer transition-all duration-300 ${
                selectedCar === index
                  ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-500"
                  : "bg-white border-gray-200 hover:bg-gray-50"
              }`}
              onClick={() => setSelectedCar(index)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">{car.name}</h4>
                    <p className="text-gray-600">{car.type}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">${car.price}</div>
                    <div className="text-gray-600 text-sm">per day</div>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-2">Available Colors:</p>
                  <div className="flex space-x-2">
                    {car.colors.map((color, colorIndex) => (
                      <div
                        key={colorIndex}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (selectedCar === index) {
                            setSelectedColor(colorIndex)
                          }
                        }}
                        className={`relative w-7 h-7 rounded-full border-2 cursor-pointer transition-all hover:scale-110 ${
                          selectedCar === index && selectedColor === colorIndex
                            ? "border-green-500 shadow-lg"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      >
                        {selectedCar === index && selectedColor === colorIndex && (
                          <div className="absolute inset-0 rounded-full bg-white/20 flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        )}
                        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-600 opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap">
                          {color.material}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Gauge className="h-3 w-3" />
                    <span>{performanceStats.fps} FPS</span>
                  </div>
                  <Badge variant={car.model3d?.objPath ? "default" : "secondary"}>
                    {car.model3d?.objPath ? "3D Model" : "Preview"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        ))}
      </div>

      {/* 3D Viewer */}
      <div className="lg:col-span-2">
        <Card className="h-[600px] relative overflow-hidden">
          <CardContent className="p-0 h-full">
            {/* 3D Canvas */}
            <div 
              ref={viewerRef}
              className="w-full h-full relative bg-gradient-to-br from-gray-900 via-gray-800 to-black"
            >
              <canvas
                ref={canvasRef}
                className="w-full h-full cursor-grab active:cursor-grabbing"
              />

              {/* Loading Overlay */}
              {isLoading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
                    <p className="text-white text-lg">Loading 3D Model...</p>
                  </div>
                </div>
              )}

              {/* Error Overlay */}
              {loadError && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <p className="text-white text-lg mb-2">{loadError || 'Failed to load 3D model'}</p>
                    <p className="text-gray-400 text-sm mb-4">Using preview mode instead</p>
                    
                    {/* 3D Model Options */}
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 max-w-md">
                      <h4 className="text-white font-bold mb-2">Better 3D Model Options:</h4>
                      <div className="space-y-2 text-sm text-gray-300">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                          <span>Use Sketchfab models (high quality)</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                          <span>Download from TurboSquid</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                          <span>Use BlenderKit models</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                          <span>Create custom models</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Fallback CSS Car Preview for cars without 3D models */}
              {(!cars[selectedCar].model3d?.objPath || loadError) && !isLoading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    {/* CSS Car Model */}
                    <div 
                      className={`relative w-96 h-56 transition-all duration-500 ${
                        isRotating ? 'animate-spin-slow' : ''
                      }`}
                      style={{
                        transform: `scale(${zoomLevel[0] / 50})`
                      }}
                    >
                      {/* Car Body */}
                      <div 
                        className="absolute inset-0 rounded-3xl shadow-2xl border border-white/20"
                        style={{
                          background: `linear-gradient(135deg, ${cars[selectedCar].colors[selectedColor].hex}, ${cars[selectedCar].colors[selectedColor].hex}dd)`,
                          filter: 'drop-shadow(0 25px 50px rgba(0,0,0,0.5))'
                        }}
                      >
                        {/* Car Details */}
                        <div className="absolute top-6 left-8 w-8 h-12 bg-black/40 rounded-lg"></div>
                        <div className="absolute top-6 right-8 w-8 h-12 bg-black/40 rounded-lg"></div>
                        <div className="absolute bottom-6 left-12 w-16 h-16 bg-black rounded-full border-4 border-gray-300"></div>
                        <div className="absolute bottom-6 right-12 w-16 h-16 bg-black rounded-full border-4 border-gray-300"></div>
                        
                        {/* Windshield */}
                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-32 h-20 bg-gradient-to-b from-cyan-200/30 to-blue-300/20 rounded-xl border border-white/30"></div>
                        
                        {/* Headlights */}
                        <div className="absolute top-1/2 left-2 w-6 h-8 bg-gradient-to-r from-yellow-200 to-white rounded-lg shadow-lg animate-pulse"></div>
                        <div className="absolute top-1/2 right-2 w-6 h-8 bg-gradient-to-l from-red-400 to-red-600 rounded-lg"></div>
                      </div>

                      {/* Interactive Hotspots */}
                      {showHotspots && cars[selectedCar].hotspots.map((hotspot, index) => (
                        <div
                          key={index}
                          className="absolute w-4 h-4 bg-cyan-400 rounded-full border-2 border-white shadow-lg animate-ping cursor-pointer"
                          style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                          title={hotspot.feature}
                          onClick={(e) => {
                            e.stopPropagation()
                            alert(`${hotspot.feature}: ${hotspot.description}`)
                          }}
                        >
                          <div className="absolute inset-0 bg-cyan-400 rounded-full animate-pulse"></div>
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity">
                            {hotspot.feature}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Car Info Overlay */}
                    <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 text-center">
                      <h3 className="text-2xl font-bold text-white mb-1">{cars[selectedCar].name}</h3>
                      <p className="text-cyan-400 text-lg">{cars[selectedCar].colors[selectedColor].name}</p>
                      <p className="text-gray-400 text-sm">{cars[selectedCar].colors[selectedColor].material} Finish</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Controls Overlay */}
              <div className="absolute top-4 left-4 space-y-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsRotating(!isRotating)}
                  className="bg-black/70 backdrop-blur-sm text-white hover:bg-black/80"
                >
                  {isRotating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                
                <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-cyan-400" />
                    <span>Zoom: {Math.round((5 / (cameraRef.current?.position.z || 5)) * 100)}%</span>
                  </div>
                </div>
                
                <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm">
                                       <div className="flex items-center space-x-2">
                       <Move3D className="h-4 w-4 text-green-400" />
                       <span>Orbit Controls</span>
                     </div>
                </div>
              </div>

              <div className="absolute top-4 right-4 space-y-2">
                <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm">
                  <div className="flex items-center space-x-2">
                    <Info className="h-4 w-4 text-blue-400" />
                    <span>{cars[selectedCar].model3d.vertices.toLocaleString()} vertices</span>
                  </div>
                </div>
                <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm">
                  <div className="flex items-center space-x-2">
                    <Gauge className="h-4 w-4 text-yellow-400" />
                    <span>{performanceStats.fps} FPS</span>
                  </div>
                </div>
              </div>

              {/* Car Info Overlay */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
                <h3 className="text-2xl font-bold text-white mb-1">{cars[selectedCar].name}</h3>
                <p className="text-cyan-400 text-lg">{cars[selectedCar].colors[selectedColor].name}</p>
                <p className="text-gray-400 text-sm">{cars[selectedCar].colors[selectedColor].material} Finish</p>
              </div>

              {/* Camera Info */}
              <div className="absolute bottom-4 right-4">
                <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm">
                  <div className="flex items-center space-x-2">
                    <Camera className="h-4 w-4 text-blue-400" />
                    <span>Orbit Controls Active</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Controls Panel */}
        <div className="mt-6">
          <Card>
            <CardContent className="p-6">
              <Tabs defaultValue="controls" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="controls">Controls</TabsTrigger>
                  <TabsTrigger value="specs">Specs</TabsTrigger>
                  <TabsTrigger value="features">Features</TabsTrigger>
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                </TabsList>

                <TabsContent value="controls" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Rotation Speed</label>
                      <Slider
                        value={rotationSpeed}
                        onValueChange={setRotationSpeed}
                        max={100}
                        min={0}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Zoom Level</label>
                      <Slider
                        value={zoomLevel}
                        onValueChange={setZoomLevel}
                        max={100}
                        min={10}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={isRotating}
                        onCheckedChange={setIsRotating}
                      />
                      <label className="text-sm font-medium text-gray-700">Auto Rotate</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={showHotspots}
                        onCheckedChange={setShowHotspots}
                      />
                      <label className="text-sm font-medium text-gray-700">Show Hotspots</label>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="specs" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(cars[selectedCar].specs).map(([key, value]) => (
                      <div key={key} className="bg-gray-50 p-3 rounded-lg">
                        <div className="text-sm text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</div>
                        <div className="text-lg font-bold text-gray-900">{value}</div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {cars[selectedCar].features.map((feature) => (
                      <Badge key={feature} variant="outline" className="justify-start">
                        <Zap className="h-3 w-3 mr-1" />
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="performance" className="space-y-4">
                  <div className="grid grid-cols-3 gap-3 p-4 bg-black/5 rounded-lg">
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">{performanceStats.fps}</div>
                      <div className="text-xs text-gray-600">FPS</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-orange-600">{performanceStats.renderTime}ms</div>
                      <div className="text-xs text-gray-600">Render Time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-600">{Math.round(performanceStats.triangles / 1000)}K</div>
                      <div className="text-xs text-gray-600">Triangles</div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
