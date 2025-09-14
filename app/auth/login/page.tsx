'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Mail, Lock, Brain, Eye, EyeOff, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  const { login, user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Check if admin mode is requested or user is coming from admin route
  useEffect(() => {
    const adminParam = searchParams.get('admin');
    const fromAdmin = searchParams.get('from') === 'admin';
    if (adminParam === 'true' || fromAdmin) {
      setIsAdminMode(true);
      setEmail('admin@naslaan.com');
      setPassword('password123');
    }
  }, [searchParams]);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN' || user.role === 'MODERATOR') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(email, password);
      
      // Redirect based on user role and admin mode
      const redirectTo = searchParams.get('redirect');
      
      // Wait briefly for user context to update
      setTimeout(() => {
        if (redirectTo) {
          router.push(redirectTo);
        } else {
          // Default redirect logic will be handled by useEffect above
          window.location.reload();
        }
      }, 100);
    } catch (error: any) {
      setError(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const quickFillAdmin = () => {
    setEmail('admin@naslaan.com');
    setPassword('password123');
    setIsAdminMode(true);
  };

  const quickFillUser = () => {
    setEmail('user1@example.com');
    setPassword('password123');
    setIsAdminMode(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => {
          // Use deterministic positioning based on index to avoid hydration mismatch
          const left = (i * 17.3) % 100;
          const top = (i * 23.7) % 100;
          const delay = (i * 0.3) % 3;
          const duration = 2 + (i * 0.2) % 3;
          
          return (
            <div
              key={i}
              className="absolute w-1 h-1 bg-green-400 rounded-full opacity-20 animate-pulse"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
              }}
            />
          );
        })}
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div className="text-3xl font-bold">
              <span className="text-green-600">nas</span>
              <span className="text-gray-900">laan</span>
              <span className="text-xs text-green-500 ml-1">AI</span>
            </div>
          </div>
          <p className="text-gray-600">Welcome back to the future of car rental</p>
        </div>

        <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className={`text-2xl font-bold ${
              isAdminMode ? 'text-red-800' : 'text-gray-900'
            }`}>
              {isAdminMode ? 'Admin Neural Login' : 'Neural Login'}
            </CardTitle>
            <CardDescription className={isAdminMode ? 'text-red-600' : ''}>
              {isAdminMode 
                ? 'Administrator access to AI management system' 
                : 'Access your AI-powered car rental account'
              }
            </CardDescription>
            {isAdminMode && (
              <div className="flex items-center justify-center space-x-2 mt-2">
                <Shield className="h-4 w-4 text-red-500" />
                <span className="text-xs text-red-600 font-medium">Enhanced Security Mode</span>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 font-medium">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 border-gray-300 focus:border-green-500 focus:ring-green-500"
                    placeholder="your@email.com"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-700 font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-12 h-12 border-gray-300 focus:border-green-500 focus:ring-green-500"
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 hover:text-gray-600"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500" 
                    disabled={isLoading}
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
                <Link 
                  href="/auth/forgot-password" 
                  className="text-sm text-green-600 hover:text-green-700 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !email || !password}
                className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    {isAdminMode ? <Shield className="h-4 w-4" /> : <Brain className="h-4 w-4" />}
                    <span>{isAdminMode ? 'Admin Sign In' : 'Sign In'}</span>
                  </div>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link 
                  href="/auth/register" 
                  className="text-green-600 hover:text-green-700 font-medium transition-colors"
                >
                  Create account
                </Link>
              </p>
            </div>

            {/* Enhanced Demo credentials with quick fill */}
            <div className="mt-6 space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-800 mb-3">Quick Demo Access:</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={quickFillAdmin}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isAdminMode 
                        ? 'bg-red-100 border-red-300 text-red-800' 
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-red-50 hover:border-red-200'
                    }`}
                    disabled={isLoading}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <Shield className="h-4 w-4" />
                      <span className="font-medium text-sm">Admin Access</span>
                    </div>
                    <div className="text-xs opacity-75">
                      admin@naslaan.com
                    </div>
                  </button>
                  
                  <button
                    type="button"
                    onClick={quickFillUser}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      !isAdminMode 
                        ? 'bg-green-100 border-green-300 text-green-800' 
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-green-50 hover:border-green-200'
                    }`}
                    disabled={isLoading}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <Brain className="h-4 w-4" />
                      <span className="font-medium text-sm">User Access</span>
                    </div>
                    <div className="text-xs opacity-75">
                      user1@example.com
                    </div>
                  </button>
                </div>
              </div>
              
              {/* Direct admin portal link */}
              <div className="text-center">
                <Link
                  href="/auth/admin"
                  className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors text-sm font-medium"
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin Portal Login</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Features */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center space-x-2 bg-green-100 rounded-full px-4 py-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-green-700 text-sm font-medium">AI-Enhanced Security Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}