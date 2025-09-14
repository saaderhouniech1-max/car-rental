"use client"

import { useState, useEffect, useRef, useCallback } from 'react'

export interface VoiceSynthesisOptions {
  rate?: number
  pitch?: number
  volume?: number
  voice?: SpeechSynthesisVoice | null
  lang?: string
}

export interface VoiceSynthesisState {
  isSupported: boolean
  isSpeaking: boolean
  isPaused: boolean
  voices: SpeechSynthesisVoice[]
  selectedVoice: SpeechSynthesisVoice | null
  rate: number
  pitch: number
  volume: number
  currentText: string
  queue: string[]
}

export function useVoiceSynthesis(initialOptions: VoiceSynthesisOptions = {}) {
  const {
    rate = 1,
    pitch = 1,
    volume = 1,
    voice = null,
    lang = 'en-US'
  } = initialOptions

  const [state, setState] = useState<VoiceSynthesisState>({
    isSupported: false,
    isSpeaking: false,
    isPaused: false,
    voices: [],
    selectedVoice: voice,
    rate,
    pitch,
    volume,
    currentText: '',
    queue: []
  })

  const synthRef = useRef<SpeechSynthesis | null>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis
      setState(prev => ({ ...prev, isSupported: true }))

      // Load voices
      const loadVoices = () => {
        const voices = synthRef.current?.getVoices() || []
        const defaultVoice = voices.find(v => v.lang.startsWith(lang)) || voices[0] || null
        
        setState(prev => ({
          ...prev,
          voices,
          selectedVoice: voice || defaultVoice
        }))
      }

      loadVoices()
      
      // Some browsers load voices asynchronously
      if (synthRef.current?.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices
      }

      return () => {
        if (synthRef.current?.onvoiceschanged !== undefined) {
          synthRef.current.onvoiceschanged = null
        }
      }
    }
  }, [voice, lang])

  const speak = useCallback((text: string, options: Partial<VoiceSynthesisOptions> = {}) => {
    if (!synthRef.current || !text.trim()) return

    // Cancel current speech
    synthRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utteranceRef.current = utterance

    // Apply options
    utterance.rate = options.rate ?? state.rate
    utterance.pitch = options.pitch ?? state.pitch
    utterance.volume = options.volume ?? state.volume
    utterance.voice = options.voice ?? state.selectedVoice
    utterance.lang = lang

    // Event handlers
    utterance.onstart = () => {
      setState(prev => ({
        ...prev,
        isSpeaking: true,
        isPaused: false,
        currentText: text
      }))
    }

    utterance.onend = () => {
      setState(prev => ({
        ...prev,
        isSpeaking: false,
        isPaused: false,
        currentText: ''
      }))
    }

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error)
      setState(prev => ({
        ...prev,
        isSpeaking: false,
        isPaused: false,
        currentText: ''
      }))
    }

    utterance.onpause = () => {
      setState(prev => ({ ...prev, isPaused: true }))
    }

    utterance.onresume = () => {
      setState(prev => ({ ...prev, isPaused: false }))
    }

    synthRef.current.speak(utterance)
  }, [state.rate, state.pitch, state.volume, state.selectedVoice, lang])

  const pause = useCallback(() => {
    if (synthRef.current && state.isSpeaking && !state.isPaused) {
      synthRef.current.pause()
    }
  }, [state.isSpeaking, state.isPaused])

  const resume = useCallback(() => {
    if (synthRef.current && state.isSpeaking && state.isPaused) {
      synthRef.current.resume()
    }
  }, [state.isSpeaking, state.isPaused])

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setState(prev => ({
        ...prev,
        isSpeaking: false,
        isPaused: false,
        currentText: '',
        queue: []
      }))
    }
  }, [])

  const setVoice = useCallback((voice: SpeechSynthesisVoice) => {
    setState(prev => ({ ...prev, selectedVoice: voice }))
  }, [])

  const setRate = useCallback((rate: number) => {
    setState(prev => ({ ...prev, rate: Math.max(0.1, Math.min(2, rate)) }))
  }, [])

  const setPitch = useCallback((pitch: number) => {
    setState(prev => ({ ...prev, pitch: Math.max(0, Math.min(2, pitch)) }))
  }, [])

  const setVolume = useCallback((volume: number) => {
    setState(prev => ({ ...prev, volume: Math.max(0, Math.min(1, volume)) }))
  }, [])

  const addToQueue = useCallback((text: string) => {
    setState(prev => ({ ...prev, queue: [...prev.queue, text] }))
  }, [])

  const speakQueue = useCallback(() => {
    if (state.queue.length === 0 || state.isSpeaking) return

    const [nextText, ...remainingQueue] = state.queue
    setState(prev => ({ ...prev, queue: remainingQueue }))
    speak(nextText)
  }, [state.queue, state.isSpeaking, speak])

  const clearQueue = useCallback(() => {
    setState(prev => ({ ...prev, queue: [] }))
  }, [])

  // Auto-play queue when speech ends
  useEffect(() => {
    if (!state.isSpeaking && state.queue.length > 0) {
      const timer = setTimeout(speakQueue, 100)
      return () => clearTimeout(timer)
    }
  }, [state.isSpeaking, state.queue.length, speakQueue])

  return {
    ...state,
    speak,
    pause,
    resume,
    stop,
    setVoice,
    setRate,
    setPitch,
    setVolume,
    addToQueue,
    speakQueue,
    clearQueue
  }
}

// Pre-built voice synthesis with common settings
export function useCarRentalVoice() {
  const synthesis = useVoiceSynthesis({
    rate: 0.9,
    pitch: 1.1,
    volume: 0.8,
    lang: 'en-US'
  })

  const speakWelcome = useCallback(() => {
    synthesis.speak("Welcome to NAS Laan Platform! How can I help you find the perfect car today?")
  }, [synthesis])

  const speakConfirmation = useCallback((carName: string) => {
    synthesis.speak(`Great choice! I found the ${carName}. Would you like me to check availability?`)
  }, [synthesis])

  const speakError = useCallback((error: string) => {
    synthesis.speak(`I'm sorry, I didn't quite understand that. ${error}. Could you please try again?`)
  }, [synthesis])

  const speakSearchResults = useCallback((count: number, carType?: string) => {
    const typeText = carType ? ` ${carType}` : ''
    synthesis.speak(`I found ${count}${typeText} cars available for you. Would you like to hear the details?`)
  }, [synthesis])

  const speakBookingConfirmation = useCallback((carName: string, date: string) => {
    synthesis.speak(`Perfect! I've reserved the ${carName} for ${date}. You'll receive a confirmation shortly.`)
  }, [synthesis])

  return {
    ...synthesis,
    speakWelcome,
    speakConfirmation,
    speakError,
    speakSearchResults,
    speakBookingConfirmation
  }
}