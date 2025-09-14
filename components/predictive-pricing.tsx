"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollReveal } from "@/components/scroll-reveal"
import { useMonitoring } from "@/lib/monitoring"
import {
  TrendingUp,
  TrendingDown,
  Brain,
  Zap,
  Clock,
  DollarSign,
  Target,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Activity,
  Database,
  Cpu,
  LineChart
} from "lucide-react"

interface PriceFactor {
  factor: string
  impact: string
  status: 'high' | 'medium' | 'low'
  icon: any
  weight: number
  trend: 'up' | 'down' | 'stable'
}

interface PricePrediction {
  time: string
  price: number
  confidence: number
  factors: string[]
  recommendation: 'book_now' | 'wait' | 'flexible'
}

interface MarketAnalysis {
  demandLevel: number
  competitionIndex: number
  seasonalMultiplier: number
  eventImpact: number
  weatherFactor: number
}

export function PredictivePricing() {
  const [currentPrice, setCurrentPrice] = useState(89)
  const [priceDirection, setPriceDirection] = useState<"up" | "down" | "stable">("stable")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [marketAnalysis, setMarketAnalysis] = useState<MarketAnalysis>({
    demandLevel: 78,
    competitionIndex: 65,
    seasonalMultiplier: 1.15,
    eventImpact: 12,
    weatherFactor: 5
  })
  const [aiConfidence, setAiConfidence] = useState(94)
  const { trackAction, recordMetric } = useMonitoring()

  // Advanced price simulation with ML factors
  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnalyzing(true)
      
      // Simulate complex ML price calculation
      setTimeout(() => {
        const demandFactor = (marketAnalysis.demandLevel / 100) * 0.3
        const seasonalFactor = (marketAnalysis.seasonalMultiplier - 1) * 0.2
        const eventFactor = (marketAnalysis.eventImpact / 100) * 0.15
        const weatherFactor = (marketAnalysis.weatherFactor / 100) * 0.1
        const randomFactor = (Math.random() - 0.5) * 0.1
        
        const totalChange = (demandFactor + seasonalFactor + eventFactor + weatherFactor + randomFactor) * currentPrice
        const newPrice = Math.max(50, Math.min(300, currentPrice + totalChange))
        
        setCurrentPrice(Math.round(newPrice * 100) / 100)
        
        // Update market analysis with small variations
        setMarketAnalysis(prev => ({
          ...prev,
          demandLevel: Math.max(0, Math.min(100, prev.demandLevel + (Math.random() - 0.5) * 10)),
          competitionIndex: Math.max(0, Math.min(100, prev.competitionIndex + (Math.random() - 0.5) * 8)),
          eventImpact: Math.max(0, Math.min(50, prev.eventImpact + (Math.random() - 0.5) * 5))
        }))
        
        // Determine price direction
        if (totalChange > 2) setPriceDirection("up")
        else if (totalChange < -2) setPriceDirection("down")
        else setPriceDirection("stable")
        
        // Update AI confidence based on market stability
        const stability = 100 - Math.abs(totalChange) * 10
        setAiConfidence(Math.round(Math.max(75, Math.min(99, stability))))
        
        setIsAnalyzing(false)
        
        // Track pricing events
        trackAction('price_update', {
          price: newPrice,
          direction: totalChange > 0 ? 'up' : 'down',
          confidence: aiConfidence
        })
      }, 1500)
    }, 5000) // Update every 5 seconds

    return () => clearInterval(interval)
  }, [currentPrice, marketAnalysis, aiConfidence, trackAction])

  const priceFactors: PriceFactor[] = [
    { 
      factor: "AI Demand Surge", 
      impact: `+${Math.round(marketAnalysis.demandLevel * 0.2)}%`, 
      status: marketAnalysis.demandLevel > 70 ? "high" : "medium", 
      icon: Brain, 
      weight: 0.35,
      trend: marketAnalysis.demandLevel > 75 ? "up" : "stable"
    },
    { 
      factor: "Weather Conditions", 
      impact: `+${marketAnalysis.weatherFactor}%`, 
      status: marketAnalysis.weatherFactor > 8 ? "medium" : "low", 
      icon: AlertTriangle, 
      weight: 0.15,
      trend: "stable"
    },
    { 
      factor: "Event Traffic", 
      impact: `+${marketAnalysis.eventImpact}%`, 
      status: marketAnalysis.eventImpact > 10 ? "high" : "low", 
      icon: Target, 
      weight: 0.20,
      trend: marketAnalysis.eventImpact > 15 ? "up" : "down"
    },
    { 
      factor: "Time of Day", 
      impact: "-5%", 
      status: "low", 
      icon: Clock, 
      weight: 0.10,
      trend: "stable"
    },
    { 
      factor: "Fleet Availability", 
      impact: "-10%", 
      status: "low", 
      icon: CheckCircle, 
      weight: 0.15,
      trend: "down"
    },
    {
      factor: "Competition Index",
      impact: `${marketAnalysis.competitionIndex > 70 ? '-' : '+'}${Math.round(Math.abs(marketAnalysis.competitionIndex - 70) * 0.2)}%`,
      status: marketAnalysis.competitionIndex > 80 ? "high" : "medium",
      icon: Activity,
      weight: 0.25,
      trend: marketAnalysis.competitionIndex > 75 ? "down" : "up"
    }
  ]

  const predictions: PricePrediction[] = [
    { 
      time: "Next Hour", 
      price: Math.round(currentPrice * 1.03), 
      confidence: aiConfidence - 2,
      factors: ["Demand", "Time"],
      recommendation: currentPrice < 95 ? "book_now" : "wait"
    },
    { 
      time: "Peak Hours", 
      price: Math.round(currentPrice * 1.25), 
      confidence: aiConfidence - 8,
      factors: ["Demand", "Events", "Time"],
      recommendation: "book_now"
    },
    { 
      time: "Tomorrow", 
      price: Math.round(currentPrice * 0.88), 
      confidence: aiConfidence - 12,
      factors: ["Availability", "Competition"],
      recommendation: "flexible"
    },
    { 
      time: "Weekend", 
      price: Math.round(currentPrice * 1.4), 
      confidence: aiConfidence - 5,
      factors: ["Seasonal", "Demand", "Events"],
      recommendation: "book_now"
    },
  ]

  const handleLockRate = () => {
    trackAction('price_lock', { 
      price: currentPrice, 
      confidence: aiConfidence 
    })
    recordMetric('price_lock_conversion', 1, { price: currentPrice })
  }

  return (
    <section className="relative z-10 py-20">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-full px-6 py-3 mb-6">
            <Brain className="h-5 w-5 text-green-400 animate-pulse" />
            <span className="text-green-400 font-medium">Quantum Price Engine</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
            Predictive Pricing AI
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Advanced algorithms predict optimal pricing based on real-time market dynamics
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Current Price Display */}
          <ScrollReveal>
            <Card className="bg-gradient-to-br from-green-900/30 to-blue-900/30 backdrop-blur-xl border border-white/20">
              <CardContent className="p-8 text-center">
                <div className="mb-6">
                  <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <DollarSign className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Current Rate</h3>
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-5xl font-bold text-green-400">${currentPrice}</span>
                    <div className="flex flex-col items-center">
                      {priceDirection === "up" && <TrendingUp className="h-6 w-6 text-green-400" />}
                      {priceDirection === "down" && <TrendingDown className="h-6 w-6 text-red-400" />}
                      {priceDirection === "stable" && <div className="w-6 h-1 bg-yellow-400 rounded"></div>}
                    </div>
                  </div>
                  <p className="text-white/60 mt-2">per day</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">AI Confidence</span>
                    <Badge className="bg-green-500 text-white">94%</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Market Position</span>
                    <Badge variant="outline" className="border-blue-400 text-blue-400">
                      Optimal
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Next Update</span>
                    <span className="text-white/60">2m 15s</span>
                  </div>
                </div>

                <Button className="w-full mt-6 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white">
                  <Zap className="mr-2 h-4 w-4" />
                  Lock This Rate
                </Button>
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* Price Factors */}
          <ScrollReveal delay={100}>
            <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
              <CardContent className="p-8">
                <div className="flex items-center space-x-3 mb-6">
                  <BarChart3 className="h-6 w-6 text-cyan-400" />
                  <h3 className="text-xl font-bold text-white">Price Factors</h3>
                </div>

                <div className="space-y-4">
                  {priceFactors.map((factor, index) => {
                    const Icon = factor.icon
                    return (
                      <div key={factor.factor} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              factor.status === "high"
                                ? "bg-red-500/20"
                                : factor.status === "medium"
                                  ? "bg-yellow-500/20"
                                  : "bg-green-500/20"
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 ${
                                factor.status === "high"
                                  ? "text-red-400"
                                  : factor.status === "medium"
                                    ? "text-yellow-400"
                                    : "text-green-400"
                              }`}
                            />
                          </div>
                          <span className="text-white text-sm">{factor.factor}</span>
                        </div>
                        <Badge
                          variant="outline"
                          className={`${
                            factor.impact.startsWith("+")
                              ? "border-red-400 text-red-400"
                              : "border-green-400 text-green-400"
                          }`}
                        >
                          {factor.impact}
                        </Badge>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Brain className="h-4 w-4 text-cyan-400" />
                    <span className="text-cyan-400 font-medium text-sm">AI Insight</span>
                  </div>
                  <p className="text-white/80 text-sm">
                    High demand detected in your area. Consider booking now to secure current rates.
                  </p>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* Price Predictions */}
          <ScrollReveal delay={200}>
            <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
              <CardContent className="p-8">
                <div className="flex items-center space-x-3 mb-6">
                  <Target className="h-6 w-6 text-purple-400" />
                  <h3 className="text-xl font-bold text-white">Price Forecast</h3>
                </div>

                <div className="space-y-4">
                  {predictions.map((prediction, index) => (
                    <div
                      key={prediction.time}
                      className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all"
                    >
                      <div>
                        <p className="text-white font-medium">{prediction.time}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-2xl font-bold text-purple-400">${prediction.price}</span>
                          <Badge variant="outline" className="border-purple-400 text-purple-400 text-xs">
                            {prediction.confidence}%
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`text-sm font-medium ${
                            prediction.price > currentPrice ? "text-red-400" : "text-green-400"
                          }`}
                        >
                          {prediction.price > currentPrice ? "+" : ""}
                          {(((prediction.price - currentPrice) / currentPrice) * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <Button
                    variant="outline"
                    className="w-full border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-white bg-transparent"
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    Set Price Alert
                  </Button>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>

        {/* Price History Chart */}
        <ScrollReveal className="mt-16">
          <Card className="bg-black/30 backdrop-blur-xl border border-white/20">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-white">24-Hour Price Evolution</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-white/60 text-sm">Actual Price</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                    <span className="text-white/60 text-sm">AI Prediction</span>
                  </div>
                </div>
              </div>

              {/* Simulated Price Chart */}
              <div className="h-64 relative bg-gradient-to-t from-gray-900/50 to-transparent rounded-lg overflow-hidden">
                <div className="absolute inset-0 flex items-end justify-around p-4">
                  {[75, 82, 78, 85, 92, 89, 95, 88, 91, 87, 89, 92].map((price, index) => (
                    <div key={index} className="flex flex-col items-center space-y-2">
                      <div
                        className="w-6 bg-gradient-to-t from-green-500 to-purple-500 rounded-t transition-all duration-1000"
                        style={{ height: `${(price / 100) * 100}%` }}
                      ></div>
                      <span className="text-white/60 text-xs">{index * 2}h</span>
                    </div>
                  ))}
                </div>

                {/* Price Lines */}
                <svg className="absolute inset-0 w-full h-full">
                  <defs>
                    <linearGradient id="price-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                  <polyline
                    fill="none"
                    stroke="url(#price-gradient)"
                    strokeWidth="2"
                    points="50,200 100,180 150,190 200,170 250,150 300,160 350,140 400,160 450,150 500,160 550,150 600,140"
                    className="animate-pulse"
                  />
                </svg>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  )
}
