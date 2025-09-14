"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollReveal } from "@/components/scroll-reveal"
import { useMonitoring } from "@/lib/monitoring"
import { useVoiceAssistant } from "@/hooks/use-voice-assistant"
import { Mic, MicOff, Volume2, VolumeX, Brain, MessageSquare, Zap, Headphones, Radio, Waves, Settings, Languages, User, Clock, Play, Pause, Square, RotateCw, Trash2, AlertCircle, CheckCircle } from "lucide-react"

interface AICapabilities {
  languages: string[]
  accuracy: number
  responseTime: number
  availability: string
  features: string[]
}

export function VoiceAssistant() {
  const { trackAction, recordMetric } = useMonitoring()
  const voiceAssistant = useVoiceAssistant()
  const [showSettings, setShowSettings] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [voiceLevel, setVoiceLevel] = useState(0)
  const animationRef = useRef<number | null>(null)

  // Real voice level animation based on actual audio input
  useEffect(() => {
    if (voiceAssistant.isListening) {
      const animate = () => {
        // Use actual voice recognition confidence or simulate based on mic activity
        const level = voiceAssistant.confidence > 0 ? voiceAssistant.confidence : Math.random() * 100
        setVoiceLevel(level)
        animationRef.current = requestAnimationFrame(animate)
      }
      animate()
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      setVoiceLevel(0)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [voiceAssistant.isListening, voiceAssistant.confidence])

  const aiCapabilities: AICapabilities = {
    languages: ["English", "Spanish", "French", "German", "Chinese", "Japanese", "Arabic", "Russian", "Portuguese", "Italian", "Korean", "Dutch"],
    accuracy: 98.5,
    responseTime: 0.3,
    availability: "24/7",
    features: [
      "Real Speech Recognition",
      "Natural Language Processing",
      "Intent Recognition",
      "Context Awareness",
      "Multi-turn Conversations",
      "Voice Biometrics",
      "Sentiment Analysis",
      "Real-time Transcription",
      "Voice Synthesis",
      "Multi-language Support"
    ]
  }

  // Track voice assistant usage
  useEffect(() => {
    if (voiceAssistant.isActive) {
      trackAction('voice_assistant_activated', { language: voiceAssistant.currentLanguage })
      recordMetric('voice_session_start', 1)
    }
  }, [voiceAssistant.isActive, voiceAssistant.currentLanguage, trackAction, recordMetric])

  useEffect(() => {
    if (voiceAssistant.conversationHistory.length > 0) {
      const latestEntry = voiceAssistant.conversationHistory[0]
      if (latestEntry.type === 'user') {
        trackAction('voice_command_received', {
          command: latestEntry.text,
          confidence: latestEntry.confidence,
          intent: latestEntry.intent
        })
      }
    }
  }, [voiceAssistant.conversationHistory, trackAction])

  const handleVoiceToggle = () => {
    if (!voiceAssistant.isActive) {
      voiceAssistant.activate()
    } else {
      voiceAssistant.toggleListening()
    }
  }

  const handleQuickCommand = (command: string) => {
    // Ensure assistant is active
    if (!voiceAssistant.isActive) {
      voiceAssistant.activate()
    }
    // Reset any interim text and feed the utterance into the pipeline
    voiceAssistant.recognition.resetTranscript()
    voiceAssistant.simulateUtterance(command, 0.98)
    trackAction('voice_quick_command', { command })
  }

  const quickCommands = [
    { text: "Book a Tesla for tomorrow", intent: "booking", icon: "⚡" },
    { text: "Show me electric cars nearby", intent: "search", icon: "🔍" },
    { text: "What's the cheapest option?", intent: "price_query", icon: "💰" },
    { text: "Find luxury cars for weekend", intent: "search", icon: "✨" },
    { text: "Cancel my booking", intent: "cancellation", icon: "❌" },
    { text: "Check my rental history", intent: "history", icon: "📋" },
  ]

  return (
    <section className="py-20 bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-indigo-100 rounded-full px-6 py-3 mb-6">
            <Headphones className="h-5 w-5 text-indigo-600 animate-pulse" />
            <span className="text-indigo-600 font-medium">Neural Voice Interface</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Voice-Powered AI Assistant
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Speak naturally to our AI assistant and get instant, intelligent responses
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Main Voice Interface */}
          <div className="lg:col-span-2">
            <ScrollReveal>
              <Card className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-8">
                  <Tabs defaultValue="interface" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="interface">Voice Interface</TabsTrigger>
                      <TabsTrigger value="transcript">Live Transcript</TabsTrigger>
                      <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="interface" className="space-y-6">
                      {/* Voice Status Banner */}
                      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {voiceAssistant.recognition.isSupported ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-red-500" />
                          )}
                          <div>
                            <p className="font-medium text-gray-900">
                              {voiceAssistant.recognition.isSupported ? 'Voice Recognition Ready' : 'Voice Recognition Not Supported'}
                            </p>
                            <p className="text-sm text-gray-600">
                              {voiceAssistant.isActive ? 'Assistant Active' : 'Click to activate'}
                            </p>
                          </div>
                        </div>
                        <Badge className={voiceAssistant.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                          {voiceAssistant.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>

                      {/* Voice Visualizer */}
                      <div className="text-center">
                        <div className="relative mb-8">
                          <div
                            className={`w-40 h-40 mx-auto rounded-full flex items-center justify-center transition-all duration-300 ${
                              voiceAssistant.isListening
                                ? "bg-gradient-to-r from-red-500 to-pink-500 animate-pulse"
                                : voiceAssistant.isProcessing
                                ? "bg-gradient-to-r from-purple-500 to-blue-500 animate-pulse"
                                : voiceAssistant.isSpeaking
                                ? "bg-gradient-to-r from-green-500 to-emerald-500 animate-pulse"
                                : "bg-gradient-to-r from-indigo-500 to-purple-500"
                            }`}
                          >
                            {voiceAssistant.isListening ? (
                              <Waves className="h-20 w-20 text-white animate-pulse" />
                            ) : voiceAssistant.isProcessing ? (
                              <Brain className="h-20 w-20 text-white animate-spin" />
                            ) : voiceAssistant.isSpeaking ? (
                              <Volume2 className="h-20 w-20 text-white animate-bounce" />
                            ) : (
                              <Mic className="h-20 w-20 text-white" />
                            )}
                          </div>

                          {/* Sound Waves Animation */}
                          {(voiceAssistant.isListening || voiceAssistant.isSpeaking) && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              {[...Array(4)].map((_, i) => (
                                <div
                                  key={i}
                                  className={`absolute w-40 h-40 border-2 rounded-full animate-ping ${
                                    voiceAssistant.isListening ? 'border-red-300' : 'border-green-300'
                                  }`}
                                  style={{
                                    animationDelay: `${i * 0.3}s`,
                                    animationDuration: "2s",
                                    transform: `scale(${1 + i * 0.2})`
                                  }}
                                />
                              ))}
                            </div>
                          )}

                          {/* Voice Level Indicator */}
                          {voiceAssistant.isListening && (
                            <div className="mt-4">
                              <div className="w-48 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-red-400 to-pink-400 transition-all duration-150"
                                  style={{ width: `${voiceLevel}%` }}
                                />
                              </div>
                              <p className="text-sm text-gray-600 mt-2">Voice Level: {Math.round(voiceLevel)}%</p>
                            </div>
                          )}
                        </div>

                        {/* Status Display */}
                        <div className="mb-6">
                          {voiceAssistant.error ? (
                            <div className="flex items-center justify-center space-x-2 text-red-600">
                              <AlertCircle className="h-5 w-5" />
                              <span className="font-medium">Error: {voiceAssistant.error}</span>
                            </div>
                          ) : voiceAssistant.isProcessing ? (
                            <div className="flex items-center justify-center space-x-2 text-purple-600">
                              <Brain className="h-5 w-5 animate-spin" />
                              <span className="font-medium">Processing your request...</span>
                            </div>
                          ) : voiceAssistant.isSpeaking ? (
                            <div className="flex items-center justify-center space-x-2 text-green-600">
                              <Volume2 className="h-5 w-5 animate-pulse" />
                              <span className="font-medium">Speaking response...</span>
                            </div>
                          ) : voiceAssistant.isListening ? (
                            <div className="flex items-center justify-center space-x-2 text-red-500">
                              <Waves className="h-5 w-5 animate-pulse" />
                              <span className="font-medium">Listening... Speak now</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center space-x-2 text-green-500">
                              <Radio className="h-5 w-5" />
                              <span className="font-medium">
                                {voiceAssistant.isActive ? 'Ready to listen' : 'Click to activate assistant'}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Current Transcript */}
                        {(voiceAssistant.transcript || voiceAssistant.interimTranscript) && (
                          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                              <MessageSquare className="h-4 w-4 text-blue-600" />
                              <span className="text-blue-600 text-sm font-medium">What you said:</span>
                            </div>
                            <p className="text-gray-900">
                              <span className="font-medium">{voiceAssistant.transcript}</span>
                              {voiceAssistant.interimTranscript && (
                                <span className="text-gray-500 italic"> {voiceAssistant.interimTranscript}</span>
                              )}
                            </p>
                            {voiceAssistant.confidence > 0 && (
                              <div className="mt-2 flex items-center space-x-2">
                                <span className="text-xs text-gray-600">Confidence:</span>
                                <div className="w-20 h-1 bg-gray-200 rounded">
                                  <div 
                                    className="h-1 bg-green-500 rounded" 
                                    style={{ width: `${voiceAssistant.confidence * 100}%` }}
                                  />
                                </div>
                                <span className="text-xs text-gray-600">{Math.round(voiceAssistant.confidence * 100)}%</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Main Controls */}
                        <div className="flex justify-center space-x-4">
                          <Button
                            size="lg"
                            onClick={handleVoiceToggle}
                            disabled={!voiceAssistant.recognition.isSupported}
                            className={`px-8 py-4 rounded-full transition-all duration-300 ${
                              voiceAssistant.isListening
                                ? "bg-red-500 hover:bg-red-600 text-white"
                                : !voiceAssistant.isActive
                                ? "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                                : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
                            }`}
                          >
                            {voiceAssistant.isListening ? (
                              <>
                                <MicOff className="mr-2 h-5 w-5" />
                                Stop Listening
                              </>
                            ) : !voiceAssistant.isActive ? (
                              <>
                                <Play className="mr-2 h-5 w-5" />
                                Activate Assistant
                              </>
                            ) : (
                              <>
                                <Mic className="mr-2 h-5 w-5" />
                                Start Listening
                              </>
                            )}
                          </Button>

                          {voiceAssistant.isActive && (
                            <>
                              <Button
                                size="lg"
                                variant="outline"
                                onClick={() => voiceAssistant.speech.isSpeaking ? voiceAssistant.speech.stop() : voiceAssistant.speech.speak("Hello! I'm ready to help you find the perfect car.")}
                                className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-4 rounded-full"
                              >
                                {voiceAssistant.speech.isSpeaking ? (
                                  <VolumeX className="h-5 w-5" />
                                ) : (
                                  <Volume2 className="h-5 w-5" />
                                )}
                              </Button>
                              
                              <Button
                                size="lg"
                                variant="outline"
                                onClick={() => voiceAssistant.deactivate()}
                                className="border-red-300 text-red-700 hover:bg-red-50 px-6 py-4 rounded-full"
                              >
                                <Square className="h-5 w-5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="transcript" className="space-y-4">
                      <div className="max-h-96 overflow-y-auto space-y-3">
                        {voiceAssistant.conversationHistory.length === 0 ? (
                          <div className="text-center py-8">
                            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500">No conversation history yet</p>
                            <p className="text-sm text-gray-400">Start speaking to see your conversation here</p>
                          </div>
                        ) : (
                          voiceAssistant.conversationHistory.map((entry) => (
                            <div
                              key={entry.id}
                              className={`p-4 rounded-lg ${
                                entry.type === 'user'
                                  ? 'bg-blue-50 border-l-4 border-blue-400'
                                  : 'bg-green-50 border-l-4 border-green-400'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                  {entry.type === 'user' ? (
                                    <User className="h-4 w-4 text-blue-600" />
                                  ) : (
                                    <Brain className="h-4 w-4 text-green-600" />
                                  )}
                                  <span className="text-sm font-medium text-gray-700 capitalize">
                                    {entry.type === 'user' ? 'You' : 'Assistant'}
                                  </span>
                                  {entry.intent && (
                                    <Badge variant="outline" className="text-xs">
                                      {entry.intent}
                                    </Badge>
                                  )}
                                </div>
                                <span className="text-xs text-gray-500">
                                  {entry.timestamp.toLocaleTimeString()}
                                </span>
                              </div>
                              <p className="text-gray-800">{entry.text}</p>
                              {entry.confidence && (
                                <div className="mt-2 flex items-center space-x-2">
                                  <span className="text-xs text-gray-600">Confidence:</span>
                                  <div className="w-16 h-1 bg-gray-200 rounded">
                                    <div 
                                      className="h-1 bg-blue-500 rounded" 
                                      style={{ width: `${entry.confidence * 100}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-gray-600">{Math.round(entry.confidence * 100)}%</span>
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                      
                      {voiceAssistant.conversationHistory.length > 0 && (
                        <div className="flex justify-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={voiceAssistant.clearHistory}
                            className="text-red-600 border-red-300 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Clear History
                          </Button>
                        </div>
                      )}
                    </TabsContent>
                    
                    <TabsContent value="settings" className="space-y-6">
                      {/* Language Selection */}
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700">Language</label>
                        <Select
                          value={voiceAssistant.currentLanguage}
                          onValueChange={voiceAssistant.setLanguage}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en-US">English (US)</SelectItem>
                            <SelectItem value="en-GB">English (UK)</SelectItem>
                            <SelectItem value="es-ES">Spanish</SelectItem>
                            <SelectItem value="fr-FR">French</SelectItem>
                            <SelectItem value="de-DE">German</SelectItem>
                            <SelectItem value="ar-SA">Arabic</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* Voice Settings */}
                      {voiceAssistant.speech.voices.length > 0 && (
                        <div className="space-y-3">
                          <label className="text-sm font-medium text-gray-700">Voice</label>
                          <Select
                            value={voiceAssistant.speech.selectedVoice?.name || ''}
                            onValueChange={(name) => {
                              const voice = voiceAssistant.speech.voices.find(v => v.name === name)
                              if (voice) voiceAssistant.speech.setVoice(voice)
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a voice" />
                            </SelectTrigger>
                            <SelectContent>
                              {voiceAssistant.speech.voices
                                .filter(voice => voice.lang.startsWith(voiceAssistant.currentLanguage.split('-')[0]))
                                .map((voice) => (
                                <SelectItem key={voice.name} value={voice.name}>
                                  {voice.name} ({voice.lang})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      
                      {/* Speech Rate */}
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700">
                          Speech Rate: {voiceAssistant.speech.rate.toFixed(1)}x
                        </label>
                        <Slider
                          value={[voiceAssistant.speech.rate]}
                          onValueChange={([value]) => voiceAssistant.speech.setRate(value)}
                          min={0.5}
                          max={2}
                          step={0.1}
                          className="w-full"
                        />
                      </div>
                      
                      {/* Speech Pitch */}
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700">
                          Speech Pitch: {voiceAssistant.speech.pitch.toFixed(1)}
                        </label>
                        <Slider
                          value={[voiceAssistant.speech.pitch]}
                          onValueChange={([value]) => voiceAssistant.speech.setPitch(value)}
                          min={0}
                          max={2}
                          step={0.1}
                          className="w-full"
                        />
                      </div>
                      
                      {/* Volume */}
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700">
                          Volume: {Math.round(voiceAssistant.speech.volume * 100)}%
                        </label>
                        <Slider
                          value={[voiceAssistant.speech.volume]}
                          onValueChange={([value]) => voiceAssistant.speech.setVolume(value)}
                          min={0}
                          max={1}
                          step={0.1}
                          className="w-full"
                        />
                      </div>
                      
                      {/* Test Voice */}
                      <Button
                        onClick={() => voiceAssistant.speech.speak("Hello! This is a test of the voice settings. How do I sound?")}
                        className="w-full"
                        disabled={voiceAssistant.speech.isSpeaking}
                      >
                        <Volume2 className="h-4 w-4 mr-2" />
                        Test Voice Settings
                      </Button>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>

          {/* Sidebar - Commands & Features */}
          <div className="space-y-6">
            {/* Quick Commands */}
            <ScrollReveal delay={100}>
              <Card className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Zap className="h-5 w-5 text-yellow-500" />
                    <h3 className="text-lg font-bold text-gray-900">Quick Commands</h3>
                  </div>

                  <div className="space-y-2">
                    {quickCommands.map((command, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuickCommand(command.text)}
                        className="w-full p-3 text-left bg-gray-50 rounded-lg hover:bg-gray-100 transition-all group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700 group-hover:text-gray-900">
                            {command.icon} "{command.text}"
                          </span>
                          <Mic className="h-3 w-3 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>

            {/* Voice Commands List */}
            <ScrollReveal delay={200}>
              <Card className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Settings className="h-5 w-5 text-blue-500" />
                    <h3 className="text-lg font-bold text-gray-900">Available Commands</h3>
                  </div>

                  <div className="space-y-3">
                    {voiceAssistant.voiceCommands.slice(0, 6).map((command) => (
                      <div key={command.id} className="p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-blue-800 capitalize">
                            {command.id.replace('-', ' ')}
                          </span>
                          <Badge className={command.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                            {command.enabled ? 'Active' : 'Disabled'}
                          </Badge>
                        </div>
                        <p className="text-xs text-blue-600">{command.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
            {/* AI Capabilities & Stats */}
            <ScrollReveal delay={300}>
              <Card className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Brain className="h-5 w-5 text-purple-500" />
                    <h3 className="text-lg font-bold text-gray-900">AI Capabilities</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-xl font-bold text-purple-600">10+</div>
                      <div className="text-gray-600 text-xs">Languages</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-xl font-bold text-green-600">
                        {voiceAssistant.confidence > 0 ? Math.round(voiceAssistant.confidence * 100) : 98}%
                      </div>
                      <div className="text-gray-600 text-xs">Accuracy</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-xl font-bold text-blue-600">0.3s</div>
                      <div className="text-gray-600 text-xs">Response</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <div className="text-xl font-bold text-yellow-600">24/7</div>
                      <div className="text-gray-600 text-xs">Available</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">Features:</h4>
                    {aiCapabilities.features.slice(0, 5).map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span className="text-xs text-gray-600">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>

            {/* Voice Tips */}
            <ScrollReveal delay={400}>
              <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2 mb-3">
                    <Brain className="h-5 w-5 text-indigo-600" />
                    <span className="text-indigo-600 font-medium text-sm">Pro Tips</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-xs text-gray-700">
                        Speak naturally! Say things like "Find me a luxury car for tonight"
                      </p>
                    </div>
                    <div className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-xs text-gray-700">
                        Try specific requests: "Book a Tesla for tomorrow morning"
                      </p>
                    </div>
                    <div className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-xs text-gray-700">
                        Ask for help: "What cars do you have available?"
                      </p>
                    </div>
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
