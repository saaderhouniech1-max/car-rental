"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollReveal } from '@/components/scroll-reveal'
import { VoiceAssistant } from '@/components/voice-assistant'
import { VoiceEnabledSearch } from '@/components/voice-enabled-search'
import { useVoiceAssistant } from '@/hooks/use-voice-assistant'
import {
  Mic, Volume2, Brain, Headphones, Zap, Settings, 
  Globe, Shield, CheckCircle, Activity, Radio, Play, Sparkles
} from 'lucide-react'

export function VoiceAssistantDemo() {
  const [activeDemo, setActiveDemo] = useState<'assistant' | 'search' | 'features'>('assistant')
  const voiceAssistant = useVoiceAssistant()

  const demoScenarios = [
    {
      title: 'Book a Car',
      description: 'Try: "Book a Tesla for tomorrow"',
      icon: '🚗',
      command: 'Book a Tesla for tomorrow morning'
    },
    {
      title: 'Search Cars', 
      description: 'Try: "Find luxury cars tonight"',
      icon: '🔍',
      command: 'Find me a luxury car for tonight'
    },
    {
      title: 'Get Pricing',
      description: 'Try: "What\'s the cheapest option?"',
      icon: '💰',
      command: 'What\'s the cheapest option available?'
    },
    {
      title: 'Check Availability',
      description: 'Try: "Any electric cars available?"',
      icon: '⚡',
      command: 'Do you have any electric cars available?'
    }
  ]

  const features = [
    {
      icon: Mic,
      title: 'Real Speech Recognition',
      description: '98% accuracy speech-to-text',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Volume2,
      title: 'Voice Synthesis',
      description: 'Natural text-to-speech responses',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: Brain,
      title: 'Intent Recognition',
      description: 'AI understands context and intentions',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Globe,
      title: 'Multi-language',
      description: '10+ languages supported',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'Local processing, secure',
      color: 'from-indigo-500 to-purple-500'
    },
    {
      icon: Zap,
      title: 'Real-time',
      description: 'Sub-second response time',
      color: 'from-yellow-500 to-orange-500'
    }
  ]

  return (
    <section className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <ScrollReveal className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full px-6 py-3 mb-6">
            <Headphones className="h-5 w-5 text-blue-400 animate-pulse" />
            <span className="text-blue-400 font-medium">Advanced Voice AI</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Voice Assistant Complete
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto">
            Experience the future of car rental with our advanced voice AI assistant.
          </p>
        </ScrollReveal>

        {/* Demo Navigation */}
        <ScrollReveal delay={100} className="mb-12">
          <div className="flex justify-center">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-2">
              <div className="flex space-x-2">
                <Button
                  onClick={() => setActiveDemo('assistant')}
                  className={`px-6 py-3 rounded-xl transition-all ${
                    activeDemo === 'assistant'
                      ? 'bg-white text-gray-900'
                      : 'bg-transparent text-white hover:bg-white/20'
                  }`}
                >
                  <Headphones className="h-4 w-4 mr-2" />
                  Full Assistant
                </Button>
                <Button
                  onClick={() => setActiveDemo('search')}
                  className={`px-6 py-3 rounded-xl transition-all ${
                    activeDemo === 'search'
                      ? 'bg-white text-gray-900'
                      : 'bg-transparent text-white hover:bg-white/20'
                  }`}
                >
                  <Mic className="h-4 w-4 mr-2" />
                  Voice Search
                </Button>
                <Button
                  onClick={() => setActiveDemo('features')}
                  className={`px-6 py-3 rounded-xl transition-all ${
                    activeDemo === 'features'
                      ? 'bg-white text-gray-900'
                      : 'bg-transparent text-white hover:bg-white/20'
                  }`}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Features
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Demo Content */}
        <div className="space-y-12">
          {activeDemo === 'assistant' && (
            <ScrollReveal delay={200}>
              <VoiceAssistant />
            </ScrollReveal>
          )}

          {activeDemo === 'search' && (
            <ScrollReveal delay={200}>
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-4">Voice-Enabled Search</h2>
                  <p className="text-gray-300">Search for cars using natural voice commands</p>
                </div>
                <VoiceEnabledSearch />
              </div>
            </ScrollReveal>
          )}

          {activeDemo === 'features' && (
            <div className="space-y-12">
              {/* Demo Scenarios */}
              <ScrollReveal delay={200}>
                <Card className="bg-white/10 backdrop-blur-xl border border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center">
                      <Play className="h-5 w-5 mr-2" />
                      Try These Voice Commands
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                      {demoScenarios.map((scenario, index) => (
                        <div
                          key={index}
                          className="p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="text-2xl">{scenario.icon}</span>
                            <h3 className="font-semibold text-white">{scenario.title}</h3>
                          </div>
                          <p className="text-gray-300 text-sm mb-3">{scenario.description}</p>
                          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                            Voice Command
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>

              {/* Features Grid */}
              <ScrollReveal delay={300}>
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-4">Advanced Features</h2>
                  <p className="text-gray-300">Cutting-edge voice technology</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {features.map((feature, index) => (
                    <Card key={index} className="bg-white/10 backdrop-blur-xl border border-white/20">
                      <CardContent className="p-6 text-center">
                        <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mx-auto mb-4`}>
                          <feature.icon className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                        <p className="text-gray-300 text-sm">{feature.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollReveal>

              {/* Technical Specs */}
              <ScrollReveal delay={400}>
                <Card className="bg-white/10 backdrop-blur-xl border border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center">
                      <Activity className="h-5 w-5 mr-2" />
                      Technical Specifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-6">
                      <div className="text-center p-4 bg-white/5 rounded-lg">
                        <div className="text-3xl font-bold text-blue-400 mb-2">98%</div>
                        <div className="text-gray-300 text-sm">Accuracy</div>
                      </div>
                      <div className="text-center p-4 bg-white/5 rounded-lg">
                        <div className="text-3xl font-bold text-green-400 mb-2">&lt; 0.3s</div>
                        <div className="text-gray-300 text-sm">Response</div>
                      </div>
                      <div className="text-center p-4 bg-white/5 rounded-lg">
                        <div className="text-3xl font-bold text-purple-400 mb-2">10+</div>
                        <div className="text-gray-300 text-sm">Languages</div>
                      </div>
                      <div className="text-center p-4 bg-white/5 rounded-lg">
                        <div className="text-3xl font-bold text-yellow-400 mb-2">24/7</div>
                        <div className="text-gray-300 text-sm">Available</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            </div>
          )}
        </div>

        {/* Call to Action */}
        <ScrollReveal delay={500} className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-white mb-4">Ready to Experience Voice AI?</h3>
            <p className="text-gray-300 mb-6">Start using our voice assistant to find and book your perfect car</p>
            <div className="flex justify-center space-x-4">
              <Button
                onClick={() => voiceAssistant.activate()}
                disabled={voiceAssistant.isActive}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 px-8 py-3 rounded-xl"
              >
                <Headphones className="h-5 w-5 mr-2" />
                {voiceAssistant.isActive ? 'Assistant Active' : 'Activate Assistant'}
              </Button>
              <Button
                onClick={() => setActiveDemo('search')}
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 px-8 py-3 rounded-xl"
              >
                <Sparkles className="h-5 w-5 mr-2" />
                Try Voice Search
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}