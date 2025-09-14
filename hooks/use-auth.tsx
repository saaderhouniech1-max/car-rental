'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiClient, User, LoginResponse } from '@/lib/api';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

interface RegisterData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    const token = apiClient.getToken();
    
    if (token) {
      try {
        // Check if we have a mock user in localStorage first
        const storedUser = localStorage.getItem('nas_laan_user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
        } else {
          await refreshUser();
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        // Token might be expired, clear it
        apiClient.removeToken();
      }
    }
    
    setIsLoading(false);
  };

  const refreshUser = async () => {
    try {
      const userData = await apiClient.getUserProfile();
      setUser(userData);
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await apiClient.login(email, password);
      
      // Backend returns user directly in response.user, not response.data.user
      setUser(response.user);
      
      toast.success('Welcome back!', {
        description: `Logged in as ${response.user.first_name} ${response.user.last_name}`,
      });
    } catch (error: any) {
      toast.error('Login failed', {
        description: error.message || 'Please check your credentials and try again.',
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      setIsLoading(true);
      const response = await apiClient.register(userData);
      
      // Backend returns user directly in response.user, not response.data.user
      setUser(response.user);
      
      toast.success('Account created successfully!', {
        description: `Welcome to Nas Laan AI, ${response.user.first_name}!`,
      });
    } catch (error: any) {
      toast.error('Registration failed', {
        description: error.message || 'Please check your information and try again.',
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Call logout API to invalidate server-side tokens
      await apiClient.logout();
    } catch (error) {
      // Even if logout API fails, we should clear local tokens
      console.error('Logout API error:', error);
    }
    
    apiClient.removeToken();
    setUser(null);
    
    toast.success('Logged out successfully', {
      description: 'Thanks for using Nas Laan AI. See you soon!',
    });
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protecting routes
export function withAuth<P extends {}>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, isLoading } = useAuth();
    
    if (isLoading) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      );
    }
    
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
            <p className="text-gray-600 mb-6">Please log in to access this page.</p>
            <a 
              href="/auth/login" 
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Go to Login
            </a>
          </div>
        </div>
      );
    }
    
    return <Component {...props} />;
  };
}

// Hook for checking user roles
export function useRole() {
  const { user } = useAuth();
  
  const hasRole = (role: string | string[]) => {
    if (!user) return false;
    
    if (Array.isArray(role)) {
      return role.includes(user.role);
    }
    
    return user.role === role;
  };
  
  const isAdmin = () => hasRole(['ADMIN', 'MODERATOR']);
  const isUser = () => hasRole('USER');
  
  return {
    hasRole,
    isAdmin,
    isUser,
    userRole: user?.role,
  };
}

export type { RegisterData };