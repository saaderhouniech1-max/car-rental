"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import { useVoiceRecognition, VoiceCommand } from './use-voice-recognition'
import { useCarRentalVoice } from './use-voice-synthesis'

export interface VoiceAssistantState {
  isActive: boolean
  isListening: boolean
  isProcessing: boolean
  isSpeaking: boolean
  currentIntent: string | null
  confidence: number
  conversationHistory: ConversationEntry[]
  supportedLanguages: string[]
  currentLanguage: string
  error: string | null
}

export interface ConversationEntry {
  id: string
  type: 'user' | 'assistant'
  text: string
  intent?: string
  confidence?: number
  timestamp: Date
  processed?: boolean
}

export interface IntentResult {
  intent: string
  confidence: number
  entities: Record<string, any>
  response: string
  action?: () => void
}

export function useVoiceAssistant() {
  const [state, setState] = useState<VoiceAssistantState>({
    isActive: false,
    isListening: false,
    isProcessing: false,
    isSpeaking: false,
    currentIntent: null,
    confidence: 0,
    conversationHistory: [],
    supportedLanguages: ['en-US', 'ar-SA', 'es-ES', 'fr-FR', 'de-DE'],
    currentLanguage: 'en-US',
    error: null
  })

  const recognition = useVoiceRecognition({
    language: state.currentLanguage,
    continuous: false,
    interimResults: true
  })

  const speech = useCarRentalVoice()
  const processingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Car rental specific voice commands
  const voiceCommands: VoiceCommand[] = [
    {
      id: 'search-cars',
      trigger: /(?:find|search|show|look for|i need|i want)\s*(?:a|an|me)?\s*(car|vehicle|sedan|suv|luxury|electric|hybrid|sports)/i,
      action: (match, confidence) => processIntent('search_cars', match, confidence),
      description: 'Search for cars',
      enabled: true
    },
    {
      id: 'book-car',
      trigger: /(?:book|reserve|rent|hire)\s*(?:a|an|the)?\s*(car|vehicle)/i,
      action: (match, confidence) => processIntent('book_car', match, confidence),
      description: 'Book a car',
      enabled: true
    },
    {
      id: 'check-availability',
      trigger: /(?:check|see|is there|do you have)\s*(?:availability|available|any)/i,
      action: (match, confidence) => processIntent('check_availability', match, confidence),
      description: 'Check car availability',
      enabled: true
    },
    {
      id: 'cancel-booking',
      trigger: /(?:cancel|remove|delete)\s*(?:my|the)?\s*(?:booking|reservation)/i,
      action: (match, confidence) => processIntent('cancel_booking', match, confidence),
      description: 'Cancel booking',
      enabled: true
    },
    {
      id: 'get-help',
      trigger: /(?:help|assist|support|what can you do)/i,
      action: (match, confidence) => processIntent('get_help', match, confidence),
      description: 'Get help',
      enabled: true
    },
    {
      id: 'pricing-info',
      trigger: /(?:price|cost|how much|expensive|cheap|budget)/i,
      action: (match, confidence) => processIntent('pricing_info', match, confidence),
      description: 'Get pricing information',
      enabled: true
    }
  ]

  // Update listening state based on recognition
  useEffect(() => {
    setState(prev => ({
      ...prev,
      isListening: recognition.isListening && state.isActive,
      error: recognition.error
    }))
  }, [recognition.isListening, recognition.error, state.isActive])

  // Update speaking state based on synthesis
  useEffect(() => {
    setState(prev => ({
      ...prev,
      isSpeaking: speech.isSpeaking
    }))
  }, [speech.isSpeaking])

  // Process voice recognition results
  useEffect(() => {
    if (recognition.results.length > 0 && state.isActive) {
      const latestResult = recognition.results[0]
      
      if (latestResult.isFinal && latestResult.confidence > 0.3) {
        addToHistory('user', latestResult.transcript, undefined, latestResult.confidence)
        processUserInput(latestResult.transcript, latestResult.confidence)
      }
    }
  }, [recognition.results, state.isActive])

  const addToHistory = useCallback((
    type: 'user' | 'assistant',
    text: string,
    intent?: string,
    confidence?: number
  ) => {
    const entry: ConversationEntry = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      text,
      intent,
      confidence,
      timestamp: new Date(),
      processed: false
    }

    setState(prev => ({
      ...prev,
      conversationHistory: [entry, ...prev.conversationHistory.slice(0, 49)] // Keep last 50 entries
    }))
  }, [])

  const processIntent = useCallback((intent: string, text: string, confidence: number) => {
    setState(prev => ({ ...prev, isProcessing: true, currentIntent: intent, confidence }))

    // Clear any existing timeout
    if (processingTimeoutRef.current) {
      clearTimeout(processingTimeoutRef.current)
    }

    processingTimeoutRef.current = setTimeout(() => {
      handleIntent(intent, text, confidence)
    }, 500) // Small delay for better UX
  }, [])

  const handleIntent = useCallback(async (intent: string, text: string, confidence: number) => {
    let response = ''
    let action: (() => void) | undefined

    try {
      switch (intent) {
        case 'search_cars':
          response = await handleSearchCars(text)
          break
        case 'book_car':
          response = await handleBookCar(text)
          break
        case 'check_availability':
          response = await handleCheckAvailability(text)
          break
        case 'cancel_booking':
          response = await handleCancelBooking(text)
          break
        case 'get_help':
          response = getHelpResponse()
          break
        case 'pricing_info':
          response = await handlePricingInfo(text)
          break
        default:
          response = "I'm not sure how to help with that. Could you please rephrase your request?"
      }

      addToHistory('assistant', response, intent, confidence)
      speech.speak(response)

    } catch (error) {
      const errorResponse = "I'm sorry, I encountered an error processing your request. Please try again."
      addToHistory('assistant', errorResponse, 'error')
      speech.speakError(errorResponse)
    } finally {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        currentIntent: null
      }))
    }
  }, [speech, addToHistory])

  const processUserInput = useCallback((text: string, confidence: number) => {
    // First try to match specific commands
    for (const command of voiceCommands) {
      if (!command.enabled) continue
      
      let isMatch = false
      
      if (typeof command.trigger === 'string') {
        if (text.toLowerCase().includes(command.trigger.toLowerCase())) {
          isMatch = true
        }
      } else if (command.trigger instanceof RegExp) {
        if (command.trigger.test(text.toLowerCase())) {
          isMatch = true
        }
      }
      
      if (isMatch) {
        command.action(text, confidence)
        return
      }
    }

    // If no specific command matches, use general NLP
    processGeneralQuery(text, confidence)
  }, [voiceCommands])

  const processGeneralQuery = useCallback((text: string, confidence: number) => {
    setState(prev => ({ ...prev, isProcessing: true }))

    // Simple keyword-based intent detection for fallback
    const lowerText = text.toLowerCase()
    
    if (lowerText.includes('car') || lowerText.includes('vehicle')) {
      if (lowerText.includes('book') || lowerText.includes('rent')) {
        handleIntent('book_car', text, confidence)
      } else {
        handleIntent('search_cars', text, confidence)
      }
    } else if (lowerText.includes('price') || lowerText.includes('cost')) {
      handleIntent('pricing_info', text, confidence)
    } else if (lowerText.includes('help')) {
      handleIntent('get_help', text, confidence)
    } else {
      // Generic response
      const response = "I understand you're looking for assistance. Could you please tell me if you'd like to search for cars, make a booking, or get help with something specific?"
      addToHistory('assistant', response)
      speech.speak(response)
      setState(prev => ({ ...prev, isProcessing: false }))
    }
  }, [handleIntent, addToHistory, speech])

  // Intent handlers
  const handleSearchCars = async (text: string): Promise<string> => {
    // Extract car type, location, date from text
    const carType = extractCarType(text)
    const location = extractLocation(text)
    const dateInfo = extractDateInfo(text)

    if (carType) {
      return `I found several ${carType} cars available. Let me show you the best options. Would you like to see luxury sedans, SUVs, or electric vehicles?`
    } else {
      return "I can help you find the perfect car. What type of vehicle are you looking for? We have sedans, SUVs, luxury cars, and electric vehicles available."
    }
  }

  const handleBookCar = async (text: string): Promise<string> => {
    return "I'd be happy to help you book a car. First, let me find available vehicles for you. What type of car would you prefer and when do you need it?"
  }

  const handleCheckAvailability = async (text: string): Promise<string> => {
    return "I'm checking our current availability. We have over 200 vehicles available right now. What specific type of car are you interested in?"
  }

  const handleCancelBooking = async (text: string): Promise<string> => {
    return "I can help you cancel your booking. For security purposes, please provide your booking reference number or the email associated with your reservation."
  }

  const handlePricingInfo = async (text: string): Promise<string> => {
    const carType = extractCarType(text)
    if (carType) {
      return `${carType} cars typically start from $45 per day. Pricing varies based on the specific model, rental duration, and season. Would you like to see exact prices for specific vehicles?`
    } else {
      return "Our car rental prices start from $35 per day for economy cars, $45 for sedans, $65 for SUVs, and $120 for luxury vehicles. Prices include insurance and unlimited mileage."
    }
  }

  const getHelpResponse = (): string => {
    return "I'm your AI assistant for NAS Laan Platform. I can help you search for cars, make bookings, check availability, get pricing information, and answer questions about our services. Just speak naturally and I'll understand!"
  }

  // Helper functions for text extraction
  const extractCarType = (text: string): string | null => {
    const carTypes = {
      'sedan': /sedan|saloon/i,
      'SUV': /suv|sport utility|4x4/i,
      'luxury': /luxury|premium|high-end/i,
      'electric': /electric|ev|tesla|eco/i,
      'hybrid': /hybrid|prius/i,
      'sports': /sports|sport|fast|performance/i,
      'economy': /economy|cheap|budget|small/i
    }

    for (const [type, regex] of Object.entries(carTypes)) {
      if (regex.test(text)) {
        return type
      }
    }
    return null
  }

  const extractLocation = (text: string): string | null => {
    // Simple location extraction - could be enhanced with proper NER
    const locationWords = ['near', 'in', 'at', 'around', 'downtown', 'airport', 'city']
    const words = text.toLowerCase().split(' ')
    
    for (let i = 0; i < words.length; i++) {
      if (locationWords.includes(words[i]) && i + 1 < words.length) {
        return words[i + 1]
      }
    }
    return null
  }

  const extractDateInfo = (text: string): string | null => {
    const dateWords = ['today', 'tomorrow', 'tonight', 'weekend', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    const words = text.toLowerCase().split(' ')
    
    for (const word of words) {
      if (dateWords.includes(word)) {
        return word
      }
    }
    return null
  }

  // Public interface methods
  const activate = useCallback(() => {
    setState(prev => ({ ...prev, isActive: true, error: null }))
    speech.speakWelcome()
  }, [speech])

  const deactivate = useCallback(() => {
    setState(prev => ({ ...prev, isActive: false }))
    recognition.stopListening()
    speech.stop()
  }, [recognition, speech])

  const startListening = useCallback(() => {
    if (!state.isActive) {
      activate()
    }
    recognition.startListening()
  }, [state.isActive, activate, recognition])

  const stopListening = useCallback(() => {
    recognition.stopListening()
  }, [recognition])

  const toggleListening = useCallback(() => {
    if (recognition.isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [recognition.isListening, startListening, stopListening])

  const setLanguage = useCallback((language: string) => {
    setState(prev => ({ ...prev, currentLanguage: language }))
  }, [])

  const clearHistory = useCallback(() => {
    setState(prev => ({ ...prev, conversationHistory: [] }))
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current)
      }
    }
  }, [])

  return {
    ...state,
    activate,
    deactivate,
    startListening,
    stopListening,
    toggleListening,
    setLanguage,
    clearHistory,
    recognition,
    speech,
    transcript: recognition.transcript,
    interimTranscript: recognition.interimTranscript,
    voiceCommands,
    // Simulate a user utterance programmatically (for quick commands/buttons)
    simulateUtterance: (text: string, confidence: number = 0.95) => {
      addToHistory('user', text, undefined, confidence)
      processUserInput(text, confidence)
    }
  }
}