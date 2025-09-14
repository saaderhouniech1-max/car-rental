/**
 * API Client Service for Nas Laan AI Platform
 * Handles all frontend-backend communication with proper error handling
 */

interface APIResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  phone?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  type: 'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Convertible' | 'Truck' | 'Electric' | 'Hybrid' | 'Luxury' | 'Sports' | 'Supercar' | 'Compact' | 'Van' | 'Pickup';
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'Plugin Hybrid';
  transmission: 'Manual' | 'Automatic' | 'CVT';
  seats: number;
  doors: number;
  luggage: number;
  dailyRate: number;
  location_lat?: number;
  location_lng?: number;
  image?: string;
  images?: string[];
  features: string[];
  isAvailable: boolean;
  averageRating: number;
  totalReviews: number;
  mileage: number;
  color: string;
  plateNumber: string;
  vin: string;
  insuranceExpiryDate: string;
  nextMaintenanceDate: string;
  description: string;
  specs: {
    engine: string;
    horsepower: number;
    torque: string;
    fuelCapacity: number;
    fuelEfficiency: string;
    topSpeed: number;
    acceleration: string;
    dimensions: {
      length: number;
      width: number;
      height: number;
      wheelbase: number;
    };
    weight: number;
    driveTrain: 'FWD' | 'RWD' | 'AWD' | '4WD';
  };
  availability: {
    startDate: string;
    endDate: string;
    isBooked: boolean;
    bookingId?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

interface Booking {
  id: string;
  carId: string;
  userId: string;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupTime: string;
  dropoffTime: string;
  totalAmount: number;
  baseAmount: number;
  taxAmount: number;
  discountAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  driverInfo: {
    name: string;
    licenseNumber: string;
    licenseExpiry: string;
    phoneNumber: string;
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phoneNumber: string;
  };
  extras: {
    insurance: boolean;
    gps: boolean;
    childSeat: boolean;
    additionalDriver: boolean;
  };
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  method: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'BANK_TRANSFER' | 'CASH';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  transactionId: string;
  gateway: 'STRIPE' | 'PAYPAL' | 'BANK';
  gatewayResponse: any;
  refundAmount?: number;
  refundReason?: string;
  createdAt: string;
  updatedAt: string;
}

interface Review {
  id: string;
  carId: string;
  userId: string;
  bookingId: string;
  rating: number;
  title: string;
  comment: string;
  categories: {
    cleanliness: number;
    performance: number;
    comfort: number;
    value: number;
    service: number;
  };
  helpful: number;
  notHelpful: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Notification {
  id: string;
  userId: string;
  type: 'BOOKING_CONFIRMED' | 'BOOKING_REMINDER' | 'PAYMENT_SUCCESS' | 'PAYMENT_FAILED' | 'CAR_AVAILABLE' | 'PRICE_DROP' | 'SYSTEM_UPDATE';
  title: string;
  message: string;
  data: any;
  isRead: boolean;
  isSent: boolean;
  sentAt?: string;
  createdAt: string;
}

interface Favorite {
  id: string;
  userId: string;
  carId: string;
  createdAt: string;
}

interface CarFilters {
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  region?: string;
  city?: string;
  fuelType?: string;
  seats?: number;
  transmission?: string;
  brand?: string;
  model?: string;
  year?: number;
  features?: string[];
  availability?: {
    startDate: string;
    endDate: string;
  };
}

interface RegionalConfig {
  morocco: {
    regions: string[];
    cities: Record<string, string[]>;
    deliveryFeeMultiplier: number;
    currency: string;
    languages: string[];
    paymentMethods: string[];
    localPartners: boolean;
  };
}

class APIClient {
  private baseURL: string;
  private token: string | null = null;
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();

  constructor() {
    this.baseURL = '/api/v1';
    
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('nas_laan_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('nas_laan_token', token);
    }
  }

  removeToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('nas_laan_token');
      localStorage.removeItem('nas_laan_refresh_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    useCache: boolean = false,
    cacheTTL: number = 30000 // 30 seconds default
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const cacheKey = `${options.method || 'GET'}:${url}`;
    
    // Check cache for GET requests
    if (useCache && options.method === 'GET' || !options.method) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < cached.ttl) {
        return cached.data;
      }
    }
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ 
          message: `HTTP ${response.status}: ${response.statusText}` 
        }));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }

      const data = await response.json();
      
      // Cache successful GET requests
      if (useCache && (options.method === 'GET' || !options.method)) {
        this.cache.set(cacheKey, {
          data,
          timestamp: Date.now(),
          ttl: cacheTTL
        });
      }
      
      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  // Authentication APIs
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    // Store the actual JWT token from the backend
    if (response.access_token) {
      this.setToken(response.access_token);
    }
    
    return response;
  }

  async register(userData: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone: string;
  }): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<void> {
    await this.request('/auth/logout', { method: 'POST' });
    this.removeToken();
  }

  async refreshToken(): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/refresh', { method: 'POST' });
  }

  // Car APIs
  async getCars(filters?: CarFilters): Promise<Car[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (typeof value === 'object') {
            params.append(key, JSON.stringify(value));
          } else {
            params.append(key, String(value));
          }
        }
      });
    }
    
    const queryString = params.toString();
    const endpoint = queryString ? `/cars?${queryString}` : '/cars';
    const response = await this.request<any>(endpoint);
    
    // Handle both array response and paginated response
    if (Array.isArray(response)) {
      return response;
    } else if (response && Array.isArray(response.cars)) {
      return response.cars;
    } else {
      console.warn('Unexpected cars API response format:', response);
      return [];
    }
  }

  async getCarById(id: string): Promise<Car> {
    return this.request<Car>(`/cars/${id}`);
  }

  async searchCars(query: string, filters?: CarFilters): Promise<Car[]> {
    const params = new URLSearchParams({ q: query });
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      });
    }
    return this.request<Car[]>(`/cars/search?${params.toString()}`);
  }

  // Booking APIs
  async createBooking(bookingData: {
    carId: string;
    startDate: string;
    endDate: string;
    pickupLocation: string;
    dropoffLocation: string;
    pickupTime: string;
    dropoffTime: string;
    driverInfo: any;
    emergencyContact: any;
    extras: any;
    notes?: string;
  }): Promise<Booking> {
    return this.request<Booking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async getBookings(): Promise<Booking[]> {
    return this.request<Booking[]>('/bookings');
  }

  async getUserBookings(): Promise<Booking[]> {
    return this.request<Booking[]>('/user/bookings', {}, true, 60000); // Cache for 1 minute
  }

  async getBookingById(id: string): Promise<Booking> {
    return this.request<Booking>(`/bookings/${id}`);
  }

  async cancelBooking(id: string, reason?: string): Promise<Booking> {
    return this.request<Booking>(`/bookings/${id}/cancel`, {
      method: 'PUT',
      body: JSON.stringify({ reason }),
    });
  }

  // Payment APIs
  async createPayment(paymentData: {
    bookingId: string;
    amount: number;
    method: string;
    currency?: string;
  }): Promise<Payment> {
    return this.request<Payment>('/payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  async getPayments(): Promise<Payment[]> {
    return this.request<Payment[]>('/payments');
  }

  async refundPayment(id: string, amount: number, reason: string): Promise<Payment> {
    return this.request<Payment>(`/payments/${id}/refund`, {
      method: 'POST',
      body: JSON.stringify({ amount, reason }),
    });
  }

  // Review APIs
  async createReview(reviewData: {
    carId: string;
    bookingId: string;
    rating: number;
    title: string;
    comment: string;
    categories: any;
  }): Promise<Review> {
    return this.request<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  }

  async getReviews(carId?: string): Promise<Review[]> {
    const endpoint = carId ? `/reviews?carId=${carId}` : '/reviews';
    return this.request<Review[]>(endpoint);
  }

  // Notification APIs
  async getNotifications(): Promise<Notification[]> {
    return this.request<Notification[]>('/notifications');
  }

  async markNotificationAsRead(id: string): Promise<void> {
    return this.request(`/notifications/${id}/read`, { method: 'PUT' });
  }

  // Favorite APIs
  async addToFavorites(carId: string): Promise<Favorite> {
    return this.request<Favorite>('/favorites', {
      method: 'POST',
      body: JSON.stringify({ carId }),
    });
  }

  async removeFromFavorites(carId: string): Promise<void> {
    return this.request(`/favorites/${carId}`, { method: 'DELETE' });
  }

  async getFavorites(): Promise<Favorite[]> {
    return this.request<Favorite[]>('/favorites');
  }

  // AI APIs
  async getAIRecommendations(userId?: string): Promise<Car[]> {
    const endpoint = userId ? `/ai/recommendations?userId=${userId}` : '/ai/recommendations';
    const response = await this.request<any>(endpoint, {}, true, 120000); // Cache for 2 minutes
    
    // Handle both array response and paginated response
    if (Array.isArray(response)) {
      return response;
    } else if (response && Array.isArray(response.cars)) {
      return response.cars;
    } else if (response && Array.isArray(response.recommendations)) {
      return response.recommendations;
    } else {
      console.warn('Unexpected AI recommendations API response format:', response);
      return [];
    }
  }

  async processVoiceCommand(audioBlob: Blob): Promise<any> {
    const formData = new FormData();
    formData.append('audio', audioBlob);
    
    return this.request('/voice/process', {
      method: 'POST',
      body: formData,
    });
  }

  // User APIs
  async getUserProfile(): Promise<User> {
    return this.request<User>('/user/profile');
  }

  async updateUserProfile(data: Partial<User>): Promise<User> {
    return this.request<User>('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Admin APIs
  async getAdminStats(): Promise<any> {
    return this.request('/admin/stats');
  }

  async getAllUsers(): Promise<User[]> {
    return this.request<User[]>('/admin/users');
  }

  async updateUserRole(userId: string, role: string): Promise<User> {
    return this.request<User>(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async getCars(): Promise<Car[]> {
    return this.request<Car[]>('/cars');
  }

  async getPayments(): Promise<Payment[]> {
    return this.request<Payment[]>('/payments');
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  clearCache(): void {
    this.cache.clear();
  }

  clearCacheForEndpoint(endpoint: string): void {
    const keysToDelete: string[] = [];
    this.cache.forEach((_, key) => {
      if (key.includes(endpoint)) {
        keysToDelete.push(key);
      }
    });
    keysToDelete.forEach(key => this.cache.delete(key));
  }
}

// Export the API client instance
export const apiClient = new APIClient();

// Export types for external use
export type {
  User,
  Car,
  Booking,
  Payment,
  Review,
  Notification,
  Favorite,
  CarFilters,
  LoginResponse,
  APIResponse
};