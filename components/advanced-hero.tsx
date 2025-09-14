"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Zap, Sparkles, ArrowRight, Play } from "lucide-react"

export function AdvancedHero() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const slides = [
    {
      title: "Neural Car Rental",
      subtitle: "AI-Powered Mobility Revolution",
      description: "Experience the future of transportation with our quantum-enhanced vehicle selection system",
      cta: "Activate AI Mode",
      background: "from-purple-900 via-blue-900 to-cyan-900",
    },
    {
      title: "Holographic Fleet",
      subtitle: "3D Vehicle Visualization",
      description: "Explore every detail of our premium vehicles in stunning holographic reality",
      cta: "Enter Holodeck",
      background: "from-cyan-900 via-teal-900 to-green-900",
    },
    {
      title: "Quantum Booking",
      subtitle: "Instant Reservation System",
      description: "Book your perfect vehicle in nanoseconds with our quantum processing algorithms",
      cta: "Quantum Jump",
      background: "from-pink-900 via-purple-900 to-indigo-900",
    },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Dynamic Background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${slides[currentSlide].background} transition-all duration-1000`}
      >
        <div className="absolute inset-0 bg-black/20"></div>

        {/* Animated Particles */}
        <div className="absolute inset-0">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`,
              }}
            />
          ))}
        </div>

        {/* Neural Network Lines */}
        <svg className="absolute inset-0 w-full h-full opacity-20">
          <defs>
            <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          {[...Array(20)].map((_, i) => (
            <line
              key={i}
              x1={`${Math.random() * 100}%`}
              y1={`${Math.random() * 100}%`}
              x2={`${Math.random() * 100}%`}
              y2={`${Math.random() * 100}%`}
              stroke="url(#line-gradient)"
              strokeWidth="1"
              className="animate-pulse"
            />
          ))}
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-6xl mx-auto px-4">
        <ScrollReveal delay={200}>
          <div className="mb-8">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Zap className="h-5 w-5 text-cyan-400" />
              <span className="text-cyan-400 font-medium">AI-Powered Platform</span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
          </div>

          <h1 className="text-6xl md:text-8xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
              {slides[currentSlide].title}
            </span>
          </h1>

          <h2 className="text-2xl md:text-3xl font-semibold text-white/90 mb-6">{slides[currentSlide].subtitle}</h2>

          <p className="text-xl text-white/80 mb-12 max-w-3xl mx-auto leading-relaxed">
            {slides[currentSlide].description}
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button
              size="lg"
              className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-4 text-lg font-medium rounded-full shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              {slides[currentSlide].cta}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="border-2 border-white/30 text-white hover:bg-white/10 px-8 py-4 text-lg font-medium rounded-full backdrop-blur-xl bg-transparent"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              <Play className="mr-2 h-5 w-5" />
              Watch Demo
            </Button>
          </div>
        </ScrollReveal>

        {/* Slide Indicators */}
        <div className="flex justify-center space-x-3 mt-12">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide ? "bg-cyan-400 shadow-lg shadow-cyan-400/50" : "bg-white/30 hover:bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-20 w-20 h-20 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full opacity-20 animate-bounce"></div>
      <div className="absolute bottom-20 right-20 w-16 h-16 bg-gradient-to-r from-pink-400 to-yellow-400 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute top-1/2 left-10 w-12 h-12 bg-gradient-to-r from-green-400 to-blue-400 rounded-full opacity-20 animate-spin-slow"></div>
    </section>
  )
}
