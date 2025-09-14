"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollReveal } from '@/components/scroll-reveal'
import { useMonitoring } from '@/lib/monitoring'
import { mlModelService, MLModel, DemandForecast, PriceOptimization } from '@/lib/ml-models'
import {
  Brain,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Zap,
  Clock,
  DollarSign,
  Users,
  AlertTriangle,
  CheckCircle,
  Activity,
  Cpu,
  Database,
  RefreshCw,
  Download,
  Settings,
  Eye,
  Lightbulb
} from 'lucide-react'

interface DashboardMetrics {
  totalRevenue: number
  revenueGrowth: number
  averageOccupancy: number
  priceOptimization: number
  customerSatisfaction: number
  aiAccuracy: number
}

export function AIDashboard() {
  const [models, setModels] = useState<MLModel[]>([])
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalRevenue: 125840,
    revenueGrowth: 12.5,
    averageOccupancy: 78.3,
    priceOptimization: 15.2,
    customerSatisfaction: 94.7,
    aiAccuracy: 91.2
  })
  const [demandForecasts, setDemandForecasts] = useState<DemandForecast[]>([])
  const [priceOptimizations, setPriceOptimizations] = useState<PriceOptimization[]>([])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [selectedModel, setSelectedModel] = useState<string>('demand-forecast')
  const { trackAction, recordMetric } = useMonitoring()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setIsRefreshing(true)
      
      // Load ML models
      const allModels = mlModelService.getAllModels()
      setModels(allModels)
      
      // Load demand forecasts
      const forecasts = await mlModelService.predictDemand('tesla-model-s', {
        start: new Date(),
        end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next 7 days
      })
      setDemandForecasts(forecasts.slice(0, 24)) // Show next 24 hours
      
      // Load price optimizations for sample cars
      const carIds = ['tesla-model-s', 'bmw-i8', 'mercedes-eqs']
      const optimizations = await Promise.all(
        carIds.map(carId => 
          mlModelService.optimizePrice(carId, 100 + Math.random() * 100, {})
        )
      )
      setPriceOptimizations(optimizations)
      
      // Update metrics with some randomization
      setMetrics(prev => ({
        ...prev,
        revenueGrowth: prev.revenueGrowth + (Math.random() - 0.5) * 2,
        averageOccupancy: Math.max(0, Math.min(100, prev.averageOccupancy + (Math.random() - 0.5) * 5)),
        aiAccuracy: Math.max(80, Math.min(99, prev.aiAccuracy + (Math.random() - 0.5) * 3))
      }))
      
      trackAction('ai_dashboard_loaded')
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleModelRetrain = async (modelId: string) => {
    try {
      const model = models.find(m => m.id === modelId)
      if (!model) return
      
      trackAction('ai_model_retrain_initiated', { modelId })
      
      // Generate mock training data
      const trainingData = Array.from({ length: 1000 }, (_, i) => ({
        features: Array.from({ length: 7 }, () => Math.random()),
        target: Math.random(),
        timestamp: new Date(Date.now() - i * 60000), // Last 1000 minutes
      }))
      
      const metrics = await mlModelService.retrainModel(modelId, trainingData)
      
      // Update models list
      const updatedModels = mlModelService.getAllModels()
      setModels(updatedModels)
      
      recordMetric('ai_model_retrained', 1, { modelId, accuracy: metrics.accuracy })
      
    } catch (error) {
      console.error('Failed to retrain model:', error)
    }
  }

  const getModelStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-500'
      case 'training': return 'bg-yellow-500 animate-pulse'
      case 'updating': return 'bg-blue-500'
      case 'error': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getModelStatusIcon = (status: string) => {
    switch (status) {
      case 'ready': return CheckCircle
      case 'training': return RefreshCw
      case 'updating': return Activity
      case 'error': return AlertTriangle
      default: return Clock
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <ScrollReveal>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Command Center</h1>
              <p className="text-gray-600">Advanced machine learning insights and automation</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                onClick={loadDashboardData}
                disabled={isRefreshing}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isRefreshing ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Refresh Data
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </ScrollReveal>

        {/* Key Metrics */}
        <ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${metrics.totalRevenue.toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Revenue Growth</p>
                    <p className="text-2xl font-bold text-gray-900">
                      +{metrics.revenueGrowth.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="text-sm text-gray-600">Occupancy Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {metrics.averageOccupancy.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Target className="h-8 w-8 text-orange-600" />
                  <div>
                    <p className="text-sm text-gray-600">Price Optimization</p>
                    <p className="text-2xl font-bold text-gray-900">
                      +{metrics.priceOptimization.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Users className="h-8 w-8 text-pink-600" />
                  <div>
                    <p className="text-sm text-gray-600">Customer Satisfaction</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {metrics.customerSatisfaction.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Brain className="h-8 w-8 text-indigo-600" />
                  <div>
                    <p className="text-sm text-gray-600">AI Accuracy</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {metrics.aiAccuracy.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollReveal>

        {/* Main Dashboard */}
        <ScrollReveal>
          <Tabs defaultValue="models" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="models">ML Models</TabsTrigger>
              <TabsTrigger value="demand">Demand Forecast</TabsTrigger>
              <TabsTrigger value="pricing">Smart Pricing</TabsTrigger>
              <TabsTrigger value="insights">AI Insights</TabsTrigger>
            </TabsList>

            {/* ML Models Tab */}
            <TabsContent value="models">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {models.map((model) => {
                  const StatusIcon = getModelStatusIcon(model.status)
                  return (
                    <Card key={model.id} className="relative overflow-hidden">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{model.name}</CardTitle>
                          <Badge className={`text-white ${getModelStatusColor(model.status)}`}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {model.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Version</p>
                            <p className="font-medium">{model.version}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Accuracy</p>
                            <p className="font-medium">{model.accuracy.toFixed(1)}%</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-gray-600">Last Trained</p>
                            <p className="font-medium">{model.lastTrained.toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleModelRetrain(model.id)}
                            disabled={model.status === 'training'}
                            className="flex-1"
                          >
                            {model.status === 'training' ? (
                              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Zap className="h-4 w-4 mr-2" />
                            )}
                            Retrain
                          </Button>
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>

            {/* Demand Forecast Tab */}
            <TabsContent value="demand">
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5 text-blue-600" />
                        <span>24-Hour Demand Forecast</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                        <div className="text-center space-y-2">
                          <BarChart3 className="h-12 w-12 text-blue-600 mx-auto" />
                          <p className="text-gray-600">Demand forecast chart would be displayed here</p>
                          <p className="text-sm text-gray-500">Integration with Chart.js or Recharts</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Peak Demand Hours</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {demandForecasts.slice(0, 5).map((forecast, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{forecast.timeSlot.toLocaleTimeString()}</p>
                            <p className="text-sm text-gray-600">
                              Confidence: {(forecast.confidence * 100).toFixed(0)}%
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-blue-600">
                              {(forecast.predictedDemand * 100).toFixed(0)}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Demand Factors</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Seasonal</span>
                        <span className="font-medium">+15%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Weather</span>
                        <span className="font-medium">+8%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Events</span>
                        <span className="font-medium">+22%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Historical</span>
                        <span className="font-medium">+12%</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Smart Pricing Tab */}
            <TabsContent value="pricing">
              <div className="grid lg:grid-cols-2 gap-6">
                {priceOptimizations.map((optimization, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <DollarSign className="h-5 w-5 text-green-600" />
                        <span>Price Optimization - {optimization.carId}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600">Current Price</p>
                          <p className="text-2xl font-bold text-gray-900">
                            ${optimization.currentPrice}
                          </p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <p className="text-sm text-gray-600">Optimized Price</p>
                          <p className="text-2xl font-bold text-green-600">
                            ${optimization.optimizedPrice}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Price Change</span>
                          <span className={`font-medium ${
                            optimization.priceChange > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {optimization.priceChange > 0 ? '+' : ''}{optimization.priceChange.toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Expected Revenue</span>
                          <span className="font-medium">${optimization.expectedRevenue.toFixed(0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Demand Elasticity</span>
                          <span className="font-medium">{optimization.demandElasticity.toFixed(2)}</span>
                        </div>
                      </div>

                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        Apply Optimization
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* AI Insights Tab */}
            <TabsContent value="insights">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Lightbulb className="h-5 w-5 text-yellow-600" />
                      <span>Revenue Optimization Insights</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <h4 className="font-medium text-yellow-800 mb-2">High Priority</h4>
                      <p className="text-yellow-700 text-sm">
                        Implement dynamic surge pricing during events to increase revenue by 15.3%
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-800 mb-2">Inventory Recommendation</h4>
                      <p className="text-blue-700 text-sm">
                        Add 3 more electric vehicles to meet growing demand and improve revenue by 12.2%
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-800 mb-2">Pricing Strategy</h4>
                      <p className="text-green-700 text-sm">
                        Increase luxury vehicle prices during peak hours by 15% for 8.5% revenue boost
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Brain className="h-5 w-5 text-indigo-600" />
                      <span>AI Model Performance</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {models.filter(m => m.status === 'ready').map((model) => (
                        <div key={model.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{model.name}</p>
                            <p className="text-sm text-gray-600">v{model.version}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-indigo-600">{model.accuracy.toFixed(1)}%</p>
                            <p className="text-xs text-gray-500">accuracy</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </ScrollReveal>
      </div>
    </div>
  )
}