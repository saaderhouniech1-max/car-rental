"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { useAccessibility, colorContrast, keyboardNavigation } from '@/hooks/use-accessibility'
import { 
  Accessibility,
  Eye,
  Volume2,
  Keyboard,
  Palette,
  Type,
  MousePointer,
  Settings,
  Monitor,
  Smartphone,
  Sun,
  Moon,
  ZoomIn,
  Focus
} from 'lucide-react'

interface AccessibilityControlsProps {
  onPreferenceChange?: (preferences: any) => void
}

export function AccessibilityControls({ onPreferenceChange }: AccessibilityControlsProps) {
  const { preferences, updatePreference } = useAccessibility()
  const [isExpanded, setIsExpanded] = useState(false)
  const [textScale, setTextScale] = useState([100])

  const handlePreferenceChange = (key: string, value: boolean) => {
    updatePreference(key as keyof typeof preferences, value)
    onPreferenceChange?.({ ...preferences, [key]: value })
  }

  const accessibilityFeatures = [
    {
      id: 'reducedMotion',
      icon: MousePointer,
      title: 'Reduce Motion',
      description: 'Minimize animations and transitions',
      value: preferences.reducedMotion
    },
    {
      id: 'highContrast',
      icon: Palette,
      title: 'High Contrast',
      description: 'Increase color contrast for better visibility',
      value: preferences.highContrast
    },
    {
      id: 'largeText',
      icon: Type,
      title: 'Large Text',
      description: 'Increase font size for better readability',
      value: preferences.largeText
    },
    {
      id: 'screenReaderOptimized',
      icon: Volume2,
      title: 'Screen Reader Optimized',
      description: 'Optimize for assistive technologies',
      value: preferences.screenReaderOptimized
    },
    {
      id: 'keyboardNavigation',
      icon: Keyboard,
      title: 'Keyboard Navigation',
      description: 'Enhanced keyboard navigation support',
      value: preferences.keyboardNavigation
    },
    {
      id: 'colorBlindFriendly',
      icon: Eye,
      title: 'Color Blind Friendly',
      description: 'Use accessible color combinations',
      value: preferences.colorBlindFriendly
    },
    {
      id: 'focusVisible',
      icon: Focus,
      title: 'Focus Indicators',
      description: 'Show clear focus indicators',
      value: preferences.focusVisible
    }
  ]

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Accessibility className="h-5 w-5" />
          <span>Accessibility Settings</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="ml-auto"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Quick Access Controls */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant={preferences.highContrast ? "default" : "outline"}
            onClick={() => handlePreferenceChange('highContrast', !preferences.highContrast)}
            className="flex items-center space-x-2 h-12"
          >
            <Palette className="h-4 w-4" />
            <span>High Contrast</span>
          </Button>
          
          <Button
            variant={preferences.largeText ? "default" : "outline"}
            onClick={() => handlePreferenceChange('largeText', !preferences.largeText)}
            className="flex items-center space-x-2 h-12"
          >
            <Type className="h-4 w-4" />
            <span>Large Text</span>
          </Button>
        </div>

        {/* Text Size Slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium flex items-center space-x-2">
              <ZoomIn className="h-4 w-4" />
              <span>Text Size</span>
            </label>
            <span className="text-sm text-gray-600">{textScale[0]}%</span>
          </div>
          <Slider
            value={textScale}
            onValueChange={setTextScale}
            min={75}
            max={150}
            step={25}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Small</span>
            <span>Normal</span>
            <span>Large</span>
          </div>
        </div>

        {/* Expanded Controls */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-medium text-gray-900">Advanced Settings</h3>
            
            <div className="space-y-4">
              {accessibilityFeatures.map((feature) => {
                const IconComponent = feature.icon
                return (
                  <div key={feature.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-start space-x-3">
                      <IconComponent className="h-5 w-5 text-gray-600 mt-0.5" />
                      <div>
                        <div className="font-medium text-sm">{feature.title}</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {feature.description}
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={feature.value}
                      onCheckedChange={(checked) => 
                        handlePreferenceChange(feature.id, checked)
                      }
                    />
                  </div>
                )
              })}
            </div>

            {/* Color Theme Preview */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Color Theme Preview</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-lg border-2 ${
                  !preferences.highContrast ? 'border-blue-500' : 'border-gray-300'
                }`}>
                  <div className="text-sm font-medium mb-2">Normal</div>
                  <div 
                    className="h-8 rounded flex items-center px-2 text-sm"
                    style={{
                      backgroundColor: colorContrast.normal.surface,
                      color: colorContrast.normal.text
                    }}
                  >
                    Sample Text
                  </div>
                </div>
                
                <div className={`p-3 rounded-lg border-2 ${
                  preferences.highContrast ? 'border-blue-500' : 'border-gray-300'
                }`}>
                  <div className="text-sm font-medium mb-2">High Contrast</div>
                  <div 
                    className="h-8 rounded flex items-center px-2 text-sm"
                    style={{
                      backgroundColor: colorContrast.highContrast.surface,
                      color: colorContrast.highContrast.text,
                      border: `1px solid ${colorContrast.highContrast.text}`
                    }}
                  >
                    Sample Text
                  </div>
                </div>
              </div>
            </div>

            {/* Keyboard Shortcuts */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Keyboard Shortcuts</h4>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span>Skip to main content</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded">Tab</kbd>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span>Open accessibility menu</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded">Alt + A</kbd>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span>Toggle high contrast</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded">Alt + C</kbd>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" size="sm">
            Reset to Defaults
          </Button>
          <Button size="sm">
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Floating Accessibility Button
export function AccessibilityFloatingButton() {
  const [isOpen, setIsOpen] = useState(false)
  
  return (
    <div className="fixed bottom-4 left-4 z-50">
      {isOpen && (
        <div className="mb-4">
          <AccessibilityControls />
        </div>
      )}
      
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={`rounded-full w-12 h-12 shadow-lg ${keyboardNavigation.focusRing}`}
        aria-label="Open accessibility settings"
        title="Accessibility Settings (Alt + A)"
      >
        <Accessibility className="h-6 w-6" />
      </Button>
    </div>
  )
}

// Skip Navigation Links
export function SkipNavigation() {
  return (
    <>
      <a
        href="#main-content"
        className={keyboardNavigation.skipLink}
      >
        Skip to main content
      </a>
      <a
        href="#navigation"
        className={keyboardNavigation.skipLink}
      >
        Skip to navigation
      </a>
      <a
        href="#footer"
        className={keyboardNavigation.skipLink}
      >
        Skip to footer
      </a>
    </>
  )
}

// ARIA Live Region for Screen Reader Announcements
export function AriaLiveRegion() {
  return (
    <>
      <div
        id="aria-live-polite"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
      <div
        id="aria-live-assertive"
        aria-live="assertive"
        aria-atomic="true"
        className="sr-only"
      />
    </>
  )
}