'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Mail, Lock, Shield, Eye, EyeOff, Brain, Users, Settings, Activity } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutTime, setLockoutTime] = useState(0);
  
  const router = useRouter();
  const searchParams = useSearchParams();

  // Auto-fill admin demo credentials on first load
  useEffect(() => {
    setEmail('admin@naslaan.com');
    setPassword('password123');
  }, []);

  // Handle lockout timer
  useEffect(() => {
    if (isLocked && lockoutTime > 0) {
      const timer = setInterval(() => {
        setLockoutTime(prev => {
          if (prev <= 1) {
            setIsLocked(false);
            setAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isLocked, lockoutTime]);

  // Redirect if already logged in as admin
  useEffect(() => {
    // Check for mock user in localStorage
    const storedUser = localStorage.getItem('nas_laan_user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role === 'ADMIN' || parsedUser.role === 'MODERATOR') {
          router.push('/admin');
        } else if (parsedUser.role === 'USER') {
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Error parsing stored user:', error);
      }
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLocked) {
      setError(`Too many failed attempts. Try again in ${lockoutTime} seconds.`);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Mock authentication for demo purposes
      if (email === 'admin@naslaan.com' && password === 'password123') {
        // Simulate successful admin login
        const mockUser = {
          id: 'admin-1',
          email: 'admin@naslaan.com',
          first_name: 'Admin',
          last_name: 'User',
          role: 'ADMIN',
          is_verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        // Store user in localStorage for demo
        localStorage.setItem('nas_laan_user', JSON.stringify(mockUser));
        localStorage.setItem('nas_laan_token', 'demo-admin-token');
        
        // Reset attempts on successful admin login
        setAttempts(0);
        
        // Redirect to admin dashboard
        const redirectTo = searchParams.get('redirect') || '/admin';
        router.push(redirectTo);
      } else {
        // Invalid credentials
        setError('Invalid admin credentials. Please check your email and password.');
        setAttempts(prev => prev + 1);
        
        // Lock account after 3 failed attempts
        if (attempts >= 2) {
          setIsLocked(true);
          setLockoutTime(300); // 5 minutes lockout
        }
      }
    } catch (error: any) {
      setError(error.message || 'Login failed');
      setAttempts(prev => prev + 1);
      
      // Lock account after 3 failed attempts
      if (attempts >= 2) {
        setIsLocked(true);
        setLockoutTime(300); // 5 minutes lockout
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => {
          // Use deterministic positioning based on index to avoid hydration mismatch
          const left = (i * 19.7) % 100;
          const top = (i * 31.3) % 100;
          const delay = (i * 0.4) % 3;
          const duration = 2 + (i * 0.25) % 3;
          
          return (
            <div
              key={i}
              className="absolute w-1 h-1 bg-blue-400 rounded-full opacity-30 animate-pulse"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
              }}
            />
          );
        })}
        
        {/* Admin security grid pattern */}
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Admin Logo and Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-3 mb-6">
            <div className="relative">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Brain className="h-3 w-3 text-white" />
              </div>
            </div>
            <div className="text-left">
              <div className="text-3xl font-bold text-white">
                <span className="text-blue-400">nas</span>
                <span className="text-white">laan</span>
                <span className="text-xs text-blue-300 ml-1">AI</span>
              </div>
              <div className="text-blue-300 text-sm font-medium">Admin Portal</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">Secure Admin Access</h1>
            <p className="text-blue-200">Advanced AI-powered administration platform</p>
          </div>
          
          {/* Security indicators */}
          <div className="flex items-center justify-center space-x-4 mt-4">
            <div className="flex items-center space-x-1 text-xs text-blue-300">
              <Shield className="h-3 w-3" />
              <span>2FA Ready</span>
            </div>
            <div className="flex items-center space-x-1 text-xs text-green-300">
              <Activity className="h-3 w-3" />
              <span>AI Security</span>
            </div>
            <div className="flex items-center space-x-1 text-xs text-purple-300">
              <Users className="h-3 w-3" />
              <span>Role-Based</span>
            </div>
          </div>
        </div>

        <Card className="border-0 shadow-2xl bg-white/10 backdrop-blur-xl border border-white/20">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-white">Administrative Login</CardTitle>
            <CardDescription className="text-blue-200">
              Authorized personnel only - All access is monitored
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center space-x-2 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-100">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {isLocked && (
                <div className="flex items-center space-x-2 p-4 bg-orange-500/20 border border-orange-500/30 rounded-lg text-orange-100">
                  <Shield className="h-4 w-4 flex-shrink-0" />
                  <div className="text-sm">
                    <div className="font-medium">Account Temporarily Locked</div>
                    <div>Unlock in: {formatTime(lockoutTime)}</div>
                  </div>
                </div>
              )}

              {attempts > 0 && !isLocked && (
                <div className="text-center text-yellow-300 text-xs">
                  Failed attempts: {attempts}/3
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white font-medium">
                  Administrator Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-300" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 bg-white/10 border-white/20 text-white placeholder-blue-200 focus:border-blue-400 focus:ring-blue-400"
                    placeholder="admin@naslaan.com"
                    required
                    disabled={isLoading || isLocked}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white font-medium">
                  Administrator Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-300" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-12 h-12 bg-white/10 border-white/20 text-white placeholder-blue-200 focus:border-blue-400 focus:ring-blue-400"
                    placeholder="Enter secure password"
                    required
                    disabled={isLoading || isLocked}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-300 hover:text-white transition-colors"
                    disabled={isLoading || isLocked}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    className="rounded border-white/20 bg-white/10 text-blue-600 focus:ring-blue-500" 
                    disabled={isLoading || isLocked}
                  />
                  <span className="text-sm text-blue-200">Secure session</span>
                </label>
                <Link 
                  href="/auth/forgot-password" 
                  className="text-sm text-blue-300 hover:text-white transition-colors"
                >
                  Reset credentials?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !email || !password || isLocked}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed border-0"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating...</span>
                  </div>
                ) : isLocked ? (
                  <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4" />
                    <span>Account Locked</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4" />
                    <span>Access Admin Portal</span>
                  </div>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-blue-200 text-sm">
                Need user access?{' '}
                <Link 
                  href="/auth/login" 
                  className="text-blue-300 hover:text-white font-medium transition-colors"
                >
                  Standard Login
                </Link>
              </p>
            </div>

            {/* Admin Demo Credentials */}
            <div className="mt-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg">
              <p className="text-sm font-medium text-blue-100 mb-2">Demo Admin Access:</p>
              <div className="text-xs text-blue-200 space-y-1">
                <p><strong>Email:</strong> admin@naslaan.com</p>
                <p><strong>Password:</strong> password123</p>
                <p><strong>Role:</strong> Administrator</p>
              </div>
            </div>
            
            {/* Security Notice */}
            <div className="mt-4 p-3 bg-slate-800/50 border border-slate-600/30 rounded-lg">
              <div className="flex items-start space-x-2">
                <Shield className="h-4 w-4 text-blue-300 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-slate-300">
                  <p className="font-medium text-blue-200 mb-1">Security Notice</p>
                  <p>All admin sessions are monitored and logged. Unauthorized access attempts will be reported.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Security Features */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center space-x-2 bg-green-500/20 rounded-full px-4 py-2 border border-green-500/30">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-green-200 text-sm font-medium">AI Security Monitoring Active</span>
          </div>
        </div>

        {/* Quick Admin Links */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center mx-auto mb-1">
              <Settings className="h-4 w-4 text-blue-300" />
            </div>
            <span className="text-xs text-blue-200">System</span>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center mx-auto mb-1">
              <Users className="h-4 w-4 text-blue-300" />
            </div>
            <span className="text-xs text-blue-200">Users</span>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center mx-auto mb-1">
              <Activity className="h-4 w-4 text-blue-300" />
            </div>
            <span className="text-xs text-blue-200">Analytics</span>
          </div>
        </div>
      </div>
    </div>
  );
}