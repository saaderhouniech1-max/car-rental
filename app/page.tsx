import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Counter } from "@/components/counter-animation"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Phone, Heart, Clock, Star, Brain, Zap, Eye, Cpu, Sparkles, Database } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { AccountDropdown } from "@/components/account-dropdown"
import { AISearchBar } from "@/components/ai-search-bar"
import { SmartRecommendations } from "@/components/smart-recommendations"
import { Car3DViewer } from "@/components/car-3d-viewer"
import { VoiceAssistant } from "@/components/voice-assistant"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4">
          {/* Top bar */}
          <div className="flex items-center justify-between py-3 text-sm border-b border-gray-100">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-2 text-gray-600">
                <Phone className="h-4 w-4 text-green-600" />
                <span>+208 333 9296</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>contact@naslaan.com</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock className="h-4 w-4 text-green-600" />
                <span>Mon - Fri 08:00 - 18:00</span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant="outline" className="border-green-500 text-green-600 animate-pulse">
                AI Active
              </Badge>
              <div className="flex space-x-2">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-green-500 hover:text-white transition-all cursor-pointer">
                  <span className="text-xs font-medium">f</span>
                </div>
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-green-500 hover:text-white transition-all cursor-pointer">
                  <span className="text-xs font-medium">t</span>
                </div>
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-green-500 hover:text-white transition-all cursor-pointer">
                  <span className="text-xs font-medium">in</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main navigation */}
          <div className="flex items-center justify-between py-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div className="text-2xl font-bold">
                <span className="text-green-600">nas</span>
                <span className="text-gray-900">laan</span>
                <span className="text-xs text-green-500 ml-1">AI</span>
              </div>
            </Link>
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-gray-700 hover:text-green-600 transition-colors font-medium">
                Home
              </Link>
              <Link href="/complete-system" className="text-gray-700 hover:text-green-600 transition-colors font-medium">
                النظام المتكامل
              </Link>
              <Link href="/cars" className="text-gray-700 hover:text-green-600 transition-colors font-medium">
                Smart Fleet
              </Link>
              <Link href="/booking" className="text-gray-700 hover:text-green-600 transition-colors font-medium">
                AI Booking
              </Link>
              <Link href="/voice-test" className="text-gray-700 hover:text-green-600 transition-colors font-medium flex items-center space-x-1">
                <span>🎤</span>
                <span>Voice AI</span>
              </Link>
              <AccountDropdown />
              <Link href="#" className="text-gray-700 hover:text-green-600 transition-colors font-medium">
                About
              </Link>
              <Link href="#" className="text-gray-700 hover:text-green-600 transition-colors font-medium">
                Contact
              </Link>
            </nav>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium px-6">
              Neural Login
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src="/images/hero-car.jpg" alt="Premium Car" fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/30 to-black/50"></div>

          {/* AI Particles Effect */}
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-green-400 rounded-full animate-pulse opacity-60"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 3}s`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <ScrollReveal delay={200}>
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Brain className="h-5 w-5 text-green-400 animate-pulse" />
              <span className="text-green-400 font-medium">AI-Powered Platform</span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Premium Car Rental
              <span className="block text-4xl md:text-5xl bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                Powered by AI
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              Experience luxury and comfort with our AI-enhanced premium fleet of vehicles
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8 py-4 text-lg font-medium"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Explore AI Fleet
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 text-lg font-medium bg-transparent"
              >
                <Eye className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* AI Search Bar */}
      <section className="relative -mt-20 z-20">
        <div className="container mx-auto px-4">
          <AISearchBar />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-green-100 rounded-full px-6 py-3 mb-6">
              <Cpu className="h-5 w-5 text-green-600" />
              <span className="text-green-600 font-medium">AI-Enhanced Features</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Why Choose Nas Laan AI</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              We provide exceptional car rental services enhanced with cutting-edge AI technology for the ultimate
              experience
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <ScrollReveal delay={100}>
              <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white group">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Brain className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Neural Recommendations</h3>
                  <p className="text-gray-600 leading-relaxed">
                    AI analyzes your preferences and suggests perfect vehicles tailored to your needs and lifestyle
                  </p>
                  <div className="mt-4 flex items-center justify-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-600 text-sm font-medium">AI Active</span>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white group">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Eye className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">AR Vehicle Preview</h3>
                  <p className="text-gray-600 leading-relaxed">
                    See cars in your environment before booking with cutting-edge augmented reality technology
                  </p>
                  <div className="mt-4 flex items-center justify-center space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    <span className="text-blue-600 text-sm font-medium">AR Ready</span>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>

            <ScrollReveal delay={300}>
              <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white group">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Cpu className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Quantum Processing</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Lightning-fast search and booking with quantum algorithms for instant results and smart matching
                  </p>
                  <div className="mt-4 flex items-center justify-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-600 text-sm font-medium">Quantum Active</span>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Trusted by Thousands</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Join thousands of satisfied customers who have chosen Nas Laan AI for their car rental needs
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <ScrollReveal className="text-center" delay={100}>
              <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl">
                <div className="text-4xl md:text-5xl font-bold text-green-600 mb-2">
                  <Counter end={15425} />
                </div>
                <p className="text-lg text-gray-600 font-medium">Happy Customers</p>
                <div className="flex items-center justify-center space-x-2 mt-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-600 text-xs font-medium">LIVE</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal className="text-center" delay={200}>
              <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl">
                <div className="text-4xl md:text-5xl font-bold text-blue-600 mb-2">
                  <Counter end={235} />
                </div>
                <p className="text-lg text-gray-600 font-medium">AI-Enhanced Cars</p>
                <div className="flex items-center justify-center space-x-2 mt-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-blue-600 text-xs font-medium">SMART</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal className="text-center" delay={300}>
              <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl">
                <div className="text-4xl md:text-5xl font-bold text-purple-600 mb-2">
                  <Counter end={98} suffix="%" />
                </div>
                <p className="text-lg text-gray-600 font-medium">AI Accuracy</p>
                <div className="flex items-center justify-center space-x-2 mt-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                  <span className="text-purple-600 text-xs font-medium">NEURAL</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal className="text-center" delay={400}>
              <div className="p-6 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl">
                <div className="text-4xl md:text-5xl font-bold text-orange-600 mb-2">
                  <Counter end={247} />
                </div>
                <p className="text-lg text-gray-600 font-medium">Quantum Nodes</p>
                <div className="flex items-center justify-center space-x-2 mt-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                  <span className="text-orange-600 text-xs font-medium">ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 3D Car Viewer */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-blue-100 rounded-full px-6 py-3 mb-6">
              <Eye className="h-5 w-5 text-blue-600" />
              <span className="text-blue-600 font-medium">3D Visualization</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Holographic Fleet Preview</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Explore our vehicles in stunning 3D detail with neural-enhanced visualization technology
            </p>
          </ScrollReveal>
          <Car3DViewer />
        </div>
      </section>

      {/* Smart Recommendations */}
      <SmartRecommendations />

      {/* Voice Assistant */}
      <VoiceAssistant />

      {/* Featured Cars Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Featured Vehicles</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Discover our handpicked selection of premium vehicles, perfect for any occasion
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                name: "BMW 3 Series",
                type: "Luxury Sedan",
                price: 89,
                aiScore: 95,
                image: "/images/BMW 3 Series.jpg",
                features: ["5 Seats", "Automatic", "Premium Audio", "GPS Navigation"],
              },
              {
                name: "Mercedes C-Class",
                type: "Executive Car",
                price: 95,
                aiScore: 92,
                image: "/images/Mercedes C-Class.webp",
                features: ["5 Seats", "Leather Interior", "Sunroof", "Advanced Safety"],
              },
              {
                name: "Audi A4",
                type: "Premium Sedan",
                price: 85,
                aiScore: 88,
                image: "/images/Audi A4.jpg",
                features: ["5 Seats", "Quattro AWD", "Virtual Cockpit", "Premium Sound"],
              },
            ].map((car, index) => (
              <ScrollReveal key={car.name} delay={index * 100}>
                <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white group">
                  <div className="relative">
                    <Image
                      src={car.image || "/placeholder.svg"}
                      alt={car.name}
                      width={400}
                      height={250}
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2">
                      <Heart className="h-5 w-5 text-gray-600 hover:text-red-500 transition-colors cursor-pointer" />
                    </div>
                    <div className="absolute top-4 left-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full px-3 py-1">
                      <div className="flex items-center space-x-1">
                        <Brain className="h-3 w-3 text-white" />
                        <span className="text-white font-bold text-xs">{car.aiScore}%</span>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{car.name}</h3>
                        <p className="text-gray-600">{car.type}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">${car.price}</p>
                        <p className="text-sm text-gray-600">per day</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-6">
                      {car.features.map((feature) => (
                        <div key={feature} className="flex items-center text-sm text-gray-600">
                          <div className="w-1.5 h-1.5 bg-green-600 rounded-full mr-2"></div>
                          {feature}
                        </div>
                      ))}
                    </div>

                    <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium">
                      <Zap className="mr-2 h-4 w-4" />
                      AI Book Now
                    </Button>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal className="text-center mt-12" delay={400}>
            <Button
              variant="outline"
              size="lg"
              className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white px-8 bg-transparent"
            >
              <Eye className="mr-2 h-5 w-5" />
              View All Smart Cars
            </Button>
          </ScrollReveal>
        </div>
      </section>

      {/* Morocco Car Rental Section */}
      <section className="py-20 bg-gradient-to-br from-red-50 via-green-50 to-red-50">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-red-500 to-green-500 text-white rounded-full px-6 py-3 mb-6">
              <span className="text-xl">🇲🇦</span>
              <span className="font-medium">المغرب • Maroc • Morocco</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">حجز السيارات في المغرب</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-4">
              Réservation de voitures au Maroc avec couverture régionale complète
            </p>
            <p className="text-lg text-gray-500 max-w-4xl mx-auto">
              Experience premium car rental across Morocco with regional pricing, local payment methods, and multilingual support
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-12">
            {[
              {
                icon: "🌍",
                title: "All Regions",
                titleAr: "جميع المناطق",
                titleFr: "Toutes les régions",
                description: "From Casablanca to Dakhla - complete coverage across Morocco",
                features: ["Casablanca-Settat", "Rabat-Salé-Kénitra", "Marrakech-Safi", "Fès-Meknès", "Tanger-Tétouan", "Dakhla-Oued Ed-Dahab"]
              },
              {
                icon: "💳",
                title: "Local Payments",
                titleAr: "طرق الدفع المحلية",
                titleFr: "Paiements locaux",
                description: "Support for all major Moroccan payment methods",
                features: ["CMI Cards", "Wafa Cash", "Orange Money", "Cash Plus", "Bank Transfer", "International Cards"]
              },
              {
                icon: "🗣️",
                title: "3 Languages",
                titleAr: "ثلاث لغات",
                titleFr: "3 langues",
                description: "Complete multilingual experience with local support",
                features: ["العربية (Arabic)", "Français (French)", "English", "RTL Support", "Local Culture", "Regional Experts"]
              }
            ].map((feature, index) => (
              <ScrollReveal key={feature.title} delay={index * 100}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm group">
                  <CardContent className="p-8">
                    <div className="text-4xl mb-4 text-center">{feature.icon}</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">{feature.title}</h3>
                    <div className="text-center mb-4">
                      <p className="text-sm text-red-600 font-medium">{feature.titleAr}</p>
                      <p className="text-sm text-green-600 font-medium">{feature.titleFr}</p>
                    </div>
                    <p className="text-gray-600 text-center mb-6">{feature.description}</p>
                    <div className="space-y-2">
                      {feature.features.map((item, idx) => (
                        <div key={idx} className="flex items-center text-sm text-gray-600">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-3"></div>
                          {item}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal className="text-center" delay={400}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 max-w-4xl mx-auto shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Start Your Morocco Journey</h3>
              <p className="text-gray-600 mb-6">
                Choose from our premium fleet with regional pricing and delivery options across all major Moroccan cities
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/booking/morocco">
                  <Button size="lg" className="bg-gradient-to-r from-red-600 to-green-600 hover:from-red-700 hover:to-green-700 text-white px-8 py-4 text-lg font-medium">
                    <span className="mr-2">🇲🇦</span>
                    Book for Morocco
                  </Button>
                </Link>
                <Link href="/cars">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-red-500 text-red-600 hover:bg-red-50 px-8 py-4 text-lg font-medium bg-transparent"
                  >
                    <Eye className="mr-2 h-5 w-5" />
                    Browse All Cars
                  </Button>
                </Link>
              </div>
              
              {/* Regional Highlights */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-200">
                {[
                  { city: "Casablanca", nameAr: "الدار البيضاء", zone: "Standard" },
                  { city: "Marrakech", nameAr: "مراكش", zone: "Extended" },
                  { city: "Rabat", nameAr: "الرباط", zone: "Standard" },
                  { city: "Fès", nameAr: "فاس", zone: "Extended" }
                ].map((city, idx) => (
                  <div key={idx} className="text-center">
                    <p className="font-medium text-gray-900">{city.city}</p>
                    <p className="text-sm text-red-600">{city.nameAr}</p>
                    <Badge variant="outline" className="mt-1 text-xs">{city.zone}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">What Our Customers Say</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Real experiences from real customers who trust Nas Laan AI for their car rental needs
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                name: "Sarah Johnson",
                role: "Business Executive",
                content:
                  "The AI recommendations were spot-on! The system suggested the perfect car for my business trip. Exceptional service and premium vehicles.",
                rating: 5,
                image: "/images/Sarah Johnson.png",
              },
              {
                name: "Michael Chen",
                role: "Travel Blogger",
                content:
                  "The AR preview feature is incredible! I could see exactly how the car would look in my driveway. The future of car rental is here.",
                rating: 5,
                image: "/images/Michael Chen.avif",
              },
              {
                name: "Emily Rodriguez",
                role: "Marketing Manager",
                content:
                  "Voice commands made booking so easy while I was driving. The AI understood exactly what I needed. Revolutionary technology!",
                rating: 5,
                image: "/images/Emily Rodriguez.jpg",
              },
            ].map((testimonial, index) => (
              <ScrollReveal key={testimonial.name} delay={index * 100}>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white">
                  <CardContent className="p-8">
                    <div className="flex items-center mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                      ))}
                      <Badge className="ml-2 bg-green-100 text-green-600 text-xs">AI Verified</Badge>
                    </div>
                    <p className="text-gray-700 mb-6 leading-relaxed italic">"{testimonial.content}"</p>
                    <div className="flex items-center">
                      <Image
                        src={testimonial.image || "/placeholder.svg"}
                        alt={testimonial.name}
                        width={60}
                        height={60}
                        className="rounded-full mr-4"
                      />
                      <div>
                        <p className="font-bold text-gray-900">{testimonial.name}</p>
                        <p className="text-gray-600">{testimonial.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-emerald-600">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Sparkles className="h-5 w-5 text-white animate-pulse" />
              <span className="text-white font-medium">AI-Powered Experience</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Start Your AI Journey?</h2>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Book your perfect car today and experience the future of transportation with Nas Laan AI
            </p>
                      <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/complete-system">
              <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100 px-8 py-4 text-lg font-medium">
                <Brain className="mr-2 h-5 w-5" />
                النظام المتكامل الشامل
              </Button>
            </Link>
            <Link href="/real-data">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-green-600 px-8 py-4 text-lg font-medium bg-transparent"
              >
                <Database className="mr-2 h-5 w-5" />
                إدارة البيانات الحقيقية
              </Button>
            </Link>
          </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <Link href="/" className="flex items-center space-x-2 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div className="text-2xl font-bold">
                  <span className="text-green-500">nas</span>
                  <span className="text-white">laan</span>
                  <span className="text-xs text-green-400 ml-1">AI</span>
                </div>
              </Link>
              <p className="text-gray-400 leading-relaxed mb-6">
                Premium car rental service powered by artificial intelligence, connecting you with quality vehicles for
                every journey.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors cursor-pointer">
                  <span className="text-sm font-medium">f</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors cursor-pointer">
                  <span className="text-sm font-medium">t</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors cursor-pointer">
                  <span className="text-sm font-medium">in</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-6 flex items-center">
                <Brain className="h-5 w-5 text-green-400 mr-2" />
                AI Services
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors flex items-center">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-3"></div>
                    Neural Car Matching
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors flex items-center">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-3"></div>
                    AR Vehicle Preview
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors flex items-center">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-3"></div>
                    Voice Assistant
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors flex items-center">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-3"></div>
                    Smart Recommendations
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-6">Support</h3>
              <ul className="space-y-3">
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                    AI Help Center
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-6">Contact Info</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-green-500" />
                  <span className="text-gray-400">+208 333 9296</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                  <span className="text-gray-400">ai@naslaan.com</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-green-500" />
                  <span className="text-gray-400">24/7 AI Support</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <Brain className="h-4 w-4 text-green-400" />
                  <span className="text-green-400 font-medium text-sm">AI Assistant</span>
                </div>
                <p className="text-gray-400 text-sm">Our neural network never sleeps. Get instant support 24/7.</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400">&copy; 2024 Nas Laan AI. All rights reserved. Powered by Neural Networks.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
