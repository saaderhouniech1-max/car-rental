"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollReveal } from "@/components/scroll-reveal"
import { useVoiceRecognition } from "@/hooks/use-voice-recognition"
import { useCarRentalVoice } from "@/hooks/use-voice-synthesis"
import { Search, Mic, MicOff, Brain, MapPin, Calendar, Zap, Sparkles, Car, Clock, Star, Volume2, Loader2 } from "lucide-react"

interface SearchResult {
  id: string
  name: string
  type: string
  price: number
  location: string
  availability: string
  features: string[]
  image?: string
}

export function VoiceEnabledSearch() {
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [lastVoiceQuery, setLastVoiceQuery] = useState("")
  
  const voice = useCarRentalVoice()
  const recognition = useVoiceRecognition({
    language: 'en-US',
    continuous: false,
    interimResults: true
  })

  const [aiSuggestions] = useState([
    "Luxury sedan for business meeting tomorrow",
    "Electric SUV for weekend family trip", 
    "Sports car for romantic date night",
    "Eco-friendly vehicle near downtown",
    "Budget car for airport pickup",
    "Convertible for sunny weekend drive"
  ])

  // Process voice input when recognition completes
  useEffect(() => {
    if (recognition.results.length > 0) {
      const latestResult = recognition.results[0]
      if (latestResult.isFinal && latestResult.transcript.trim()) {
        setSearchQuery(latestResult.transcript)
        setLastVoiceQuery(latestResult.transcript)
        handleSearch(latestResult.transcript)
        voice.speak(`Searching for ${latestResult.transcript}`)
      }
    }
  }, [recognition.results, voice])

  // Handle voice search toggle
  const handleVoiceToggle = useCallback(() => {
    if (recognition.isListening) {
      recognition.stopListening()
    } else {
      recognition.startListening()
      voice.speak("I'm listening. Tell me what kind of car you're looking for.")
    }
  }, [recognition, voice])

  // Simulate search functionality
  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) return

    setIsSearching(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Mock search results based on query
    const mockResults: SearchResult[] = [
      {
        id: '1',
        name: 'Tesla Model S',
        type: 'Electric Luxury Sedan',
        price: 120,
        location: 'Downtown',
        availability: 'Available now',
        features: ['Autopilot', 'Premium Interior', 'Supercharging']
      },
      {
        id: '2', 
        name: 'BMW X5',
        type: 'Luxury SUV',
        price: 95,
        location: 'Airport',
        availability: 'Available tomorrow',
        features: ['All-wheel drive', 'Panoramic roof', 'Premium sound']
      },
      {
        id: '3',
        name: 'Porsche 911',
        type: 'Sports Car',
        price: 200,
        location: 'City Center',
        availability: 'Available this weekend',
        features: ['Sport mode', 'Convertible', 'High performance']
      }
    ]
    
    setSearchResults(mockResults)
    setIsSearching(false)
    
    // Voice feedback
    voice.speakSearchResults(mockResults.length, extractCarType(query))
  }, [voice])

  const extractCarType = (query: string): string | undefined => {
    const types = ['sedan', 'suv', 'sports', 'luxury', 'electric', 'convertible']
    const lowerQuery = query.toLowerCase()
    return types.find(type => lowerQuery.includes(type))
  }

  const handleQuickSearch = (suggestion: string) => {
    setSearchQuery(suggestion)
    handleSearch(suggestion)
  }

  const handleTextSearch = () => {
    handleSearch(searchQuery)
  }

  return (
    <ScrollReveal>
      <Card className="bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl">
        <CardContent className="p-8">
          {/* AI Status */}
          <div className="flex items-center justify-center mb-6">
            <div className="flex items-center space-x-3 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full px-6 py-3">
              <Brain className="h-5 w-5 text-green-600 animate-pulse" />
              <span className="text-green-600 font-medium">
                {recognition.isSupported ? 'Voice AI Ready' : 'Voice Search Available'}
              </span>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <div
                  className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"
                  style={{ animationDelay: "0.2s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"
                  style={{ animationDelay: "0.4s" }}
                ></div>
              </div>
            </div>
          </div>

          {/* Voice Recognition Status */}
          {recognition.isListening && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Mic className="h-5 w-5 text-red-600 animate-pulse" />
                <span className="text-red-600 font-medium">Listening...</span>
              </div>
              {recognition.interimTranscript && (
                <p className="text-center text-gray-700 italic">
                  "{recognition.interimTranscript}"
                </p>
              )}
            </div>
          )}

          {/* Last Voice Query */}
          {lastVoiceQuery && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-1">
                <Volume2 className="h-4 w-4 text-blue-600" />
                <span className="text-blue-600 font-medium text-sm">Voice Query:</span>
              </div>
              <p className="text-gray-700">"{lastVoiceQuery}"</p>
            </div>
          )}

          {/* Main Search */}
          <div className="relative mb-8">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-6 w-6 text-green-600" />
                <Input
                  placeholder="Type or speak: 'Find me a luxury car for tonight'"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleTextSearch()}
                  className="pl-14 pr-20 py-6 text-lg bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-500 focus:border-green-500 focus:ring-green-500 rounded-2xl"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                  {recognition.isSupported && (
                    <Button
                      size="sm"
                      onClick={handleVoiceToggle}
                      disabled={voice.isSpeaking}
                      className={`rounded-full p-2 ${
                        recognition.isListening
                          ? "bg-red-500 hover:bg-red-600 animate-pulse"
                          : "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                      }`}
                    >
                      {recognition.isListening ? (
                        <MicOff className="h-4 w-4 text-white" />
                      ) : (
                        <Mic className="h-4 w-4 text-white" />
                      )}
                    </Button>
                  )}
                </div>
              </div>

              <Button
                size="lg"
                onClick={handleTextSearch}
                disabled={isSearching || !searchQuery.trim()}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 px-8 py-6 rounded-2xl shadow-lg"
              >
                {isSearching ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Zap className="mr-2 h-5 w-5" />
                )}
                {isSearching ? 'Searching...' : 'AI Search'}
              </Button>
            </div>
          </div>

          {/* Quick Filters */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="flex items-center space-x-3 bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all cursor-pointer">
              <MapPin className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-gray-900 font-medium">Location</p>
                <p className="text-gray-600 text-sm">AI detects your area</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all cursor-pointer">
              <Calendar className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-gray-900 font-medium">Smart Dates</p>
                <p className="text-gray-600 text-sm">Optimal timing</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all cursor-pointer">
              <Car className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-gray-900 font-medium">AI Match</p>
                <p className="text-gray-600 text-sm">Perfect vehicle</p>
              </div>
            </div>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Search Results</h3>
              <div className="grid gap-4">
                {searchResults.map((result) => (
                  <div key={result.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-900">{result.name}</h4>
                        <p className="text-gray-600">{result.type}</p>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          <span>${result.price}/day</span>
                          <span>📍 {result.location}</span>
                          <span>✅ {result.availability}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {result.features.map((feature, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button size="sm" className="bg-green-500 hover:bg-green-600">
                        Book Now
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Suggestions */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="h-5 w-5 text-yellow-500" />
              <span className="text-gray-900 font-medium">AI Suggestions</span>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {aiSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickSearch(suggestion)}
                  className="flex items-center justify-between bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-all group text-left"
                >
                  <span className="text-gray-700 text-sm">{suggestion}</span>
                  <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Badge variant="outline" className="border-green-500 text-green-600 text-xs">
                      AI
                    </Badge>
                    <Star className="h-4 w-4 text-yellow-500" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Real-time Stats */}
          <div className="flex items-center justify-center space-x-8 mt-8 pt-6 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{searchResults.length || 247}</div>
              <div className="text-gray-600 text-sm">Cars Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {recognition.confidence > 0 ? Math.round(recognition.confidence * 100) : 98}%
              </div>
              <div className="text-gray-600 text-sm">Voice Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                <Clock className="h-6 w-6 inline mr-1" />
                2.3s
              </div>
              <div className="text-gray-600 text-sm">Avg Response</div>
            </div>
          </div>

          {/* Voice Recognition Error */}
          {recognition.error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <MicOff className="h-5 w-5 text-red-600" />
                <span className="text-red-600 font-medium">Voice Recognition Error:</span>
              </div>
              <p className="text-red-700 mt-1">{recognition.error}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </ScrollReveal>
  )
}