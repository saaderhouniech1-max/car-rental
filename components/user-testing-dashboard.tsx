"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useMonitoring } from '@/lib/monitoring'
import { 
  TestTube, 
  Users, 
  Clock, 
  Target, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Star,
  MessageSquare,
  BarChart3,
  Eye,
  MousePointer,
  Smartphone
} from 'lucide-react'

interface UserTestResult {
  id: string
  userId: string
  testName: string
  variant: string
  action: string
  timestamp: Date
  duration: number
  success: boolean
  feedback?: string
  metadata?: Record<string, any>
}

interface ABTestConfig {
  id: string
  name: string
  description: string
  variants: {
    control: any
    treatment: any
  }
  trafficSplit: number // 0-1, percentage for treatment group
  isActive: boolean
  startDate: Date
  endDate?: Date
}

interface UserFeedback {
  id: string
  userId: string
  type: 'rating' | 'comment' | 'bug_report' | 'suggestion'
  content: string
  rating?: number
  page: string
  timestamp: Date
  resolved: boolean
}

interface HeatmapData {
  x: number
  y: number
  clicks: number
  element?: string
  timestamp: Date
}

// Hook for user testing and analytics
export function useUserTesting() {
  const [testResults, setTestResults] = useState<UserTestResult[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [currentTest, setCurrentTest] = useState<string | null>(null)
  const { trackAction, recordMetric } = useMonitoring()
  const startTimeRef = useRef<number>(0)

  const startTest = useCallback((testName: string, variant: string) => {
    setCurrentTest(testName)
    setIsRecording(true)
    startTimeRef.current = Date.now()
    
    trackAction('user_test_started', { testName, variant })
  }, [trackAction])

  const recordAction = useCallback((action: string, success: boolean = true, metadata?: Record<string, any>) => {
    if (!isRecording || !currentTest) return

    const duration = Date.now() - startTimeRef.current
    const result: UserTestResult = {
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: 'current_user', // Would come from auth context
      testName: currentTest,
      variant: 'control', // Would be determined by A/B test
      action,
      timestamp: new Date(),
      duration,
      success,
      metadata
    }

    setTestResults(prev => [...prev, result])
    recordMetric(`test_action_${action}`, duration)
    trackAction('user_test_action', result)
  }, [isRecording, currentTest, recordMetric, trackAction])

  const endTest = useCallback((feedback?: string) => {
    if (currentTest) {
      const totalDuration = Date.now() - startTimeRef.current
      
      trackAction('user_test_completed', {
        testName: currentTest,
        duration: totalDuration,
        feedback
      })
    }
    
    setCurrentTest(null)
    setIsRecording(false)
  }, [currentTest, trackAction])

  return {
    testResults,
    isRecording,
    currentTest,
    startTest,
    recordAction,
    endTest
  }
}

// Hook for A/B testing
export function useABTest() {
  const [activeTests, setActiveTests] = useState<ABTestConfig[]>([])
  const [userVariants, setUserVariants] = useState<Record<string, string>>({})
  const { trackAction } = useMonitoring()

  const getVariant = useCallback((testId: string): string => {
    if (userVariants[testId]) {
      return userVariants[testId]
    }

    const test = activeTests.find(t => t.id === testId)
    if (!test || !test.isActive) {
      return 'control'
    }

    // Simple hash-based assignment for consistent user experience
    const userId = 'current_user' // Would come from auth context
    const hash = userId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0)
      return a & a
    }, 0)
    
    const variant = Math.abs(hash) % 100 < (test.trafficSplit * 100) ? 'treatment' : 'control'
    
    setUserVariants(prev => ({ ...prev, [testId]: variant }))
    trackAction('ab_test_assigned', { testId, variant })
    
    return variant
  }, [activeTests, userVariants, trackAction])

  const trackConversion = useCallback((testId: string, conversionType: string) => {
    const variant = userVariants[testId] || 'control'
    trackAction('ab_test_conversion', { testId, variant, conversionType })
  }, [userVariants, trackAction])

  return {
    getVariant,
    trackConversion,
    activeTests
  }
}

// Hook for collecting user feedback
export function useFeedback() {
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([])
  const { trackAction } = useMonitoring()

  const submitFeedback = useCallback((
    type: UserFeedback['type'], 
    content: string, 
    rating?: number
  ) => {
    const feedback: UserFeedback = {
      id: `feedback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: 'current_user',
      type,
      content,
      rating,
      page: window.location.pathname,
      timestamp: new Date(),
      resolved: false
    }

    setFeedbacks(prev => [...prev, feedback])
    trackAction('user_feedback_submitted', feedback)
    
    return feedback.id
  }, [trackAction])

  return {
    feedbacks,
    submitFeedback
  }
}

// Hook for heatmap data collection
export function useHeatmap() {
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([])
  const { trackAction } = useMonitoring()

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const data: HeatmapData = {
        x: event.clientX,
        y: event.clientY,
        clicks: 1,
        element: (event.target as HTMLElement)?.tagName?.toLowerCase(),
        timestamp: new Date()
      }

      setHeatmapData(prev => {
        const existingIndex = prev.findIndex(
          item => Math.abs(item.x - data.x) < 10 && Math.abs(item.y - data.y) < 10
        )

        if (existingIndex >= 0) {
          const updated = [...prev]
          updated[existingIndex].clicks += 1
          return updated
        }

        return [...prev, data]
      })

      trackAction('heatmap_click', data)
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [trackAction])

  return { heatmapData }
}

// User Testing Dashboard Component
export function UserTestingDashboard() {
  const { testResults, startTest, endTest, isRecording } = useUserTesting()
  const { feedbacks, submitFeedback } = useFeedback()
  const { heatmapData } = useHeatmap()
  const [showFeedbackForm, setShowFeedbackForm] = useState(false)
  const [feedbackContent, setFeedbackContent] = useState('')
  const [feedbackRating, setFeedbackRating] = useState(5)

  const handleSubmitFeedback = () => {
    if (feedbackContent.trim()) {
      submitFeedback('comment', feedbackContent, feedbackRating)
      setFeedbackContent('')
      setFeedbackRating(5)
      setShowFeedbackForm(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">User Testing Dashboard</h1>
        <div className="flex space-x-2">
          <Button
            onClick={() => startTest('navigation_flow', 'control')}
            disabled={isRecording}
          >
            <TestTube className="h-4 w-4 mr-2" />
            Start Test
          </Button>
          <Button
            onClick={() => endTest()}
            disabled={!isRecording}
            variant="outline"
          >
            End Test
          </Button>
        </div>
      </div>

      {/* Test Status */}
      {isRecording && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="flex items-center space-x-2 p-4">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-700 font-medium">Recording user test session</span>
          </CardContent>
        </Card>
      )}

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
            <TestTube className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{testResults.length}</div>
            <p className="text-xs text-muted-foreground">
              This session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {testResults.length ? Math.round((testResults.filter(t => t.success).length / testResults.length) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Task completion
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {testResults.length ? Math.round(testResults.reduce((sum, t) => sum + t.duration, 0) / testResults.length / 1000) : 0}s
            </div>
            <p className="text-xs text-muted-foreground">
              Per task
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Click Points</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{heatmapData.length}</div>
            <p className="text-xs text-muted-foreground">
              Interaction points
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Test Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Recent Test Results</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {testResults.slice(-5).map((result) => (
              <div key={result.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  {result.success ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  )}
                  <div>
                    <div className="font-medium">{result.action}</div>
                    <div className="text-sm text-gray-500">{result.testName}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{Math.round(result.duration / 1000)}s</div>
                  <div className="text-sm text-gray-500">
                    {result.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* User Feedback */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>User Feedback</span>
            </CardTitle>
            <Button
              onClick={() => setShowFeedbackForm(!showFeedbackForm)}
              size="sm"
            >
              Leave Feedback
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showFeedbackForm && (
            <div className="space-y-4 p-4 border rounded-lg mb-4">
              <div>
                <label className="block text-sm font-medium mb-2">Rating</label>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setFeedbackRating(rating)}
                      className={`p-1 ${
                        rating <= feedbackRating ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                    >
                      <Star className="h-5 w-5 fill-current" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Feedback</label>
                <Textarea
                  value={feedbackContent}
                  onChange={(e) => setFeedbackContent(e.target.value)}
                  placeholder="Share your thoughts about the user experience..."
                  className="min-h-20"
                />
              </div>
              <div className="flex space-x-2">
                <Button onClick={handleSubmitFeedback}>Submit</Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowFeedbackForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {feedbacks.slice(-3).map((feedback) => (
              <div key={feedback.id} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline">{feedback.type}</Badge>
                  <div className="flex items-center space-x-1">
                    {feedback.rating && (
                      <div className="flex">
                        {Array.from({ length: feedback.rating }, (_, i) => (
                          <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                        ))}
                      </div>
                    )}
                    <span className="text-sm text-gray-500">
                      {feedback.timestamp.toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <p className="text-gray-700">{feedback.content}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}