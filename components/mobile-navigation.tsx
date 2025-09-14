"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useOnlineStatus } from '@/hooks/use-pwa'
import { 
  Home, 
  Search, 
  Calendar, 
  User, 
  Menu,
  Bell,
  Heart,
  Settings,
  Car,
  CreditCard,
  HelpCircle,
  LogOut,
  X,
  ChevronRight,
  Wifi,
  WifiOff
} from 'lucide-react'

interface MobileNavProps {
  userId?: string
  unreadNotifications?: number
}

export function MobileNavigation({ userId, unreadNotifications = 0 }: MobileNavProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const pathname = usePathname()
  const { isOnline } = useOnlineStatus()

  // Auto-hide navigation on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false) // Hide when scrolling down
      } else {
        setIsVisible(true) // Show when scrolling up
      }
      
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  const mainNavItems = [
    {
      href: '/',
      label: 'Home',
      icon: Home,
      isActive: pathname === '/'
    },
    {
      href: '/cars',
      label: 'Cars',
      icon: Search,
      isActive: pathname.startsWith('/cars')
    },
    {
      href: '/orders',
      label: 'Bookings',
      icon: Calendar,
      isActive: pathname.startsWith('/orders')
    },
    {
      href: '/profile',
      label: 'Profile',
      icon: User,
      isActive: pathname.startsWith('/profile')
    }
  ]

  const menuItems = [
    {
      section: 'Account',
      items: [
        { href: '/profile', label: 'Profile', icon: User },
        { href: '/favorites', label: 'Favorites', icon: Heart },
        { href: '/profile/settings', label: 'Settings', icon: Settings }
      ]
    },
    {
      section: 'Bookings',
      items: [
        { href: '/orders', label: 'My Bookings', icon: Calendar },
        { href: '/orders/history', label: 'Booking History', icon: Car },
        { href: '/booking/morocco', label: '🇲🇦 Morocco Booking', icon: Calendar },
        { href: '/profile/payments', label: 'Payment Methods', icon: CreditCard }
      ]
    },
    {
      section: 'Support',
      items: [
        { href: '/help', label: 'Help Center', icon: HelpCircle },
        { href: '/contact', label: 'Contact Us', icon: Bell }
      ]
    }
  ]

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav className={`
        fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 
        transform transition-transform duration-300 md:hidden
        ${isVisible ? 'translate-y-0' : 'translate-y-full'}
      `}>
        {/* Connection Status Bar */}
        {!isOnline && (
          <div className="bg-red-500 text-white text-xs py-1 px-4 flex items-center justify-center">
            <WifiOff className="h-3 w-3 mr-1" />
            Offline Mode - Limited functionality
          </div>
        )}
        
        <div className="grid grid-cols-4 h-16">
          {mainNavItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex flex-col items-center justify-center space-y-1 p-2
                  ${item.isActive 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{item.label}</span>
                {item.label === 'Profile' && unreadNotifications > 0 && (
                  <Badge className="absolute top-1 right-1 h-4 w-4 p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </Badge>
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Top Mobile Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Car className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">NAS Laan</span>
          </Link>

          <div className="flex items-center space-x-2">
            {/* Connection Status */}
            <div className="flex items-center">
              {isOnline ? (
                <Wifi className="h-4 w-4 text-green-600" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-600" />
              )}
            </div>

            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative p-2">
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </Badge>
              )}
            </Button>

            {/* Menu Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(true)}
              className="p-2"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Slide-out Menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
          
          {/* Menu Panel */}
          <div className="absolute top-0 right-0 h-full w-80 bg-white shadow-xl">
            <Card className="h-full rounded-none border-0">
              <CardContent className="p-0 h-full flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="font-semibold text-lg">Menu</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                {/* User Info */}
                {userId && (
                  <div className="p-4 border-b bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">User Profile</div>
                        <div className="text-sm text-gray-600">Manage your account</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Menu Items */}
                <div className="flex-1 overflow-y-auto">
                  {menuItems.map((section, index) => (
                    <div key={index}>
                      <div className="px-4 py-3 border-b bg-gray-50">
                        <h3 className="font-medium text-sm text-gray-700 uppercase tracking-wide">
                          {section.section}
                        </h3>
                      </div>
                      <div className="py-2">
                        {section.items.map((item) => {
                          const Icon = item.icon
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                            >
                              <Icon className="h-5 w-5" />
                              <span className="flex-1">{item.label}</span>
                              <ChevronRight className="h-4 w-4 text-gray-400" />
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t bg-gray-50">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <LogOut className="h-4 w-4 mr-3" />
                    Sign Out
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Spacer for bottom navigation */}
      <div className="h-16 md:hidden" />
    </>
  )
}

// Floating Action Button for Quick Actions
export function MobileFloatingActions() {
  const [isExpanded, setIsExpanded] = useState(false)
  const { isOnline } = useOnlineStatus()

  const actions = [
    {
      icon: Search,
      label: 'Find Cars',
      href: '/cars',
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      icon: Calendar,
      label: 'Quick Book',
      href: '/booking/quick',
      color: 'bg-green-600 hover:bg-green-700'
    },
    {
      icon: Bell,
      label: 'Notifications',
      href: '/notifications',
      color: 'bg-purple-600 hover:bg-purple-700'
    }
  ]

  return (
    <div className="fixed bottom-20 right-4 z-40 md:hidden">
      {/* Expanded Actions */}
      {isExpanded && (
        <div className="mb-4 space-y-3">
          {actions.map((action, index) => {
            const Icon = action.icon
            return (
              <Link
                key={index}
                href={action.href}
                className={`
                  flex items-center space-x-3 px-4 py-3 rounded-full shadow-lg text-white
                  transform transition-all duration-200 hover:scale-105 ${action.color}
                `}
                onClick={() => setIsExpanded(false)}
              >
                <Icon className="h-5 w-5" />
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            )
          })}
        </div>
      )}

      {/* Main FAB */}
      <Button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          w-14 h-14 rounded-full shadow-lg transition-all duration-300
          ${isExpanded ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}
          ${!isOnline ? 'opacity-50' : ''}
        `}
        disabled={!isOnline}
      >
        {isExpanded ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <Menu className="h-6 w-6 text-white" />
        )}
      </Button>

      {!isOnline && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs text-red-600 whitespace-nowrap">
          Offline
        </div>
      )}
    </div>
  )
}