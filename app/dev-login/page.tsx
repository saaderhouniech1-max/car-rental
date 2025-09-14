'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, Brain, Zap } from 'lucide-react';

export default function DevLoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const handleDevLogin = async () => {
    try {
      // Auto-login as admin for development
      await login('admin@naslaan.com', 'devpassword123');
      router.push('/admin');
    } catch (error) {
      console.error('Dev login failed:', error);
    }
  };

  const handleSkipAuth = () => {
    // Skip authentication and go directly to admin
    router.push('/admin');
  };

  useEffect(() => {
    // Check if we're in development mode
    if (process.env.NODE_ENV !== 'development') {
      router.push('/');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Development Login</CardTitle>
          <p className="text-gray-600 mt-2">Nas Laan AI Platform - Admin Access</p>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <Zap className="h-5 w-5 text-yellow-600 mr-2" />
              <p className="text-sm text-yellow-800 font-medium">Development Mode</p>
            </div>
            <p className="text-xs text-yellow-700 mt-1">
              This page is only available in development environment.
            </p>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={handleDevLogin}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3"
            >
              <Brain className="h-4 w-4 mr-2" />
              Login as Admin (Mock Auth)
            </Button>
            
            <Button 
              onClick={handleSkipAuth}
              variant="outline"
              className="w-full py-3"
            >
              <Shield className="h-4 w-4 mr-2" />
              Skip Authentication
            </Button>
          </div>

          <div className="text-center pt-4">
            <p className="text-xs text-gray-500">
              Development credentials: admin@naslaan.com / devpassword123
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
