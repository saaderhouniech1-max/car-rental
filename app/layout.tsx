import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { AuthProvider } from '@/hooks/use-auth'
import { Toaster } from 'sonner'
import { Suspense } from 'react'
import { ClientPerformanceWrapper } from '@/components/client-performance-wrapper'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nas Laan AI - Premium Car Rental Platform',
  description: 'Experience the future of car rental with AI-powered recommendations, smart search, and seamless booking.',
  keywords: 'car rental, AI, premium cars, booking, rental platform',
  authors: [{ name: 'Nas Laan AI Team' }],
  openGraph: {
    title: 'Nas Laan AI - Premium Car Rental Platform',
    description: 'Experience the future of car rental with AI-powered recommendations, smart search, and seamless booking.',
    type: 'website',
  },
  other: {
    'theme-color': '#ffffff',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'default',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        {/* DNS prefetch for external domains */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//api.nas-laan-platform.com" />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          }>
            {children}
          </Suspense>
          
          <Toaster 
            position="top-right" 
            richColors 
            closeButton
            theme="light"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#ffffff',
                border: '1px solid #e5e7eb',
                color: '#374151',
              },
            }}
          />
          
          {/* Performance monitoring for development */}
          <ClientPerformanceWrapper />
        </AuthProvider>
      </body>
    </html>
  )
}
