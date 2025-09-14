"use client"

import { useState, useEffect, useRef, useCallback } from 'react'

export interface VoiceRecognitionResult {
  transcript: string
  confidence: number
  isFinal: boolean
  timestamp: Date
}

export interface VoiceRecognitionOptions {
  language?: string
  continuous?: boolean
  interimResults?: boolean
  maxAlternatives?: number
  grammars?: SpeechGrammarList
}

export interface VoiceRecognitionState {
  isListening: boolean
  isSupported: boolean
  transcript: string
  interimTranscript: string
  confidence: number
  error: string | null
  results: VoiceRecognitionResult[]
}

export function useVoiceRecognition(options: VoiceRecognitionOptions = {}) {
  const {
    language = 'en-US',
    continuous = false,
    interimResults = true,
    maxAlternatives = 1,
    grammars
  } = options

  const [state, setState] = useState<VoiceRecognitionState>({
    isListening: false,
    isSupported: false,
    transcript: '',
    interimTranscript: '',
    confidence: 0,
    error: null,
    results: []
  })

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const finalTranscriptRef = useRef('')

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        setState(prev => ({ ...prev, isSupported: true }))
        
        const recognition = recognitionRef.current
        recognition.continuous = continuous
        recognition.interimResults = interimResults
        recognition.lang = language
        recognition.maxAlternatives = maxAlternatives
        
        if (grammars) {
          recognition.grammars = grammars
        }

        // Event handlers
        recognition.onstart = () => {
          setState(prev => ({ 
            ...prev, 
            isListening: true, 
            error: null,
            transcript: '',
            interimTranscript: ''
          }))
          finalTranscriptRef.current = ''
        }

        recognition.onend = () => {
          setState(prev => ({ ...prev, isListening: false }))
        }

        recognition.onerror = (event) => {
          setState(prev => ({ 
            ...prev, 
            error: event.error,
            isListening: false 
          }))
        }

        recognition.onresult = (event) => {
          let interimTranscript = ''
          let finalTranscript = finalTranscriptRef.current

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i]
            const transcript = result[0].transcript

            if (result.isFinal) {
              finalTranscript += transcript
              const resultData: VoiceRecognitionResult = {
                transcript,
                confidence: result[0].confidence || 0,
                isFinal: true,
                timestamp: new Date()
              }
              
              setState(prev => ({
                ...prev,
                results: [resultData, ...prev.results.slice(0, 9)], // Keep last 10 results
                confidence: result[0].confidence || 0
              }))
            } else {
              interimTranscript += transcript
            }
          }

          finalTranscriptRef.current = finalTranscript
          setState(prev => ({
            ...prev,
            transcript: finalTranscript,
            interimTranscript
          }))
        }
      } else {
        setState(prev => ({ ...prev, isSupported: false }))
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
    }
  }, [language, continuous, interimResults, maxAlternatives, grammars])

  const startListening = useCallback(() => {
    if (recognitionRef.current && !state.isListening) {
      try {
        recognitionRef.current.start()
      } catch (error) {
        setState(prev => ({ 
          ...prev, 
          error: error instanceof Error ? error.message : 'Recognition start failed' 
        }))
      }
    }
  }, [state.isListening])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && state.isListening) {
      recognitionRef.current.stop()
    }
  }, [state.isListening])

  const abortListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.abort()
      setState(prev => ({ ...prev, isListening: false }))
    }
  }, [])

  const resetTranscript = useCallback(() => {
    finalTranscriptRef.current = ''
    setState(prev => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
      results: []
    }))
  }, [])

  const toggleListening = useCallback(() => {
    if (state.isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [state.isListening, startListening, stopListening])

  return {
    ...state,
    startListening,
    stopListening,
    abortListening,
    resetTranscript,
    toggleListening
  }
}

// Voice Commands Hook
export interface VoiceCommand {
  id: string
  trigger: string | RegExp
  action: (match: string, confidence: number) => void
  description: string
  enabled: boolean
}

export function useVoiceCommands(commands: VoiceCommand[], options: VoiceRecognitionOptions = {}) {
  const recognition = useVoiceRecognition({
    ...options,
    continuous: true,
    interimResults: false
  })

  const [matchedCommand, setMatchedCommand] = useState<VoiceCommand | null>(null)
  const [commandHistory, setCommandHistory] = useState<Array<{
    command: VoiceCommand
    transcript: string
    confidence: number
    timestamp: Date
  }>>([])

  const processCommand = useCallback((transcript: string, confidence: number) => {
    const lowerTranscript = transcript.toLowerCase().trim()
    
    for (const command of commands) {
      if (!command.enabled) continue
      
      let isMatch = false
      let matchText = ''
      
      if (typeof command.trigger === 'string') {
        const triggerLower = command.trigger.toLowerCase()
        if (lowerTranscript.includes(triggerLower)) {
          isMatch = true
          matchText = lowerTranscript
        }
      } else if (command.trigger instanceof RegExp) {
        const match = lowerTranscript.match(command.trigger)
        if (match) {
          isMatch = true
          matchText = match[0]
        }
      }
      
      if (isMatch) {
        setMatchedCommand(command)
        command.action(matchText, confidence)
        
        setCommandHistory(prev => [{
          command,
          transcript,
          confidence,
          timestamp: new Date()
        }, ...prev.slice(0, 19)]) // Keep last 20 commands
        
        break
      }
    }
  }, [commands])

  useEffect(() => {
    if (recognition.results.length > 0) {
      const latestResult = recognition.results[0]
      if (latestResult.isFinal && latestResult.confidence > 0.5) {
        processCommand(latestResult.transcript, latestResult.confidence)
      }
    }
  }, [recognition.results, processCommand])

  return {
    ...recognition,
    matchedCommand,
    commandHistory,
    processCommand
  }
}