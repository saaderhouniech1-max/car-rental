/**
 * Booking Database Model and Mock Storage
 * Provides comprehensive booking management functionality
 */

export interface Booking {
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
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  paymentMethod?: string;
  paymentIntentId?: string;
  notes?: string;
  cancelReason?: string;
  cancellationFee?: number;
  refundAmount?: number;
  driverInfo: DriverInfo;
  emergencyContact: EmergencyContact;
  bookingExtras: BookingExtra[];
  createdAt: string;
  updatedAt: string;
}

export interface DriverInfo {
  licenseNumber: string;
  licenseExpiryDate: string;
  licenseCountry: string;
  dateOfBirth: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phoneNumber: string;
  email: string;
}

export interface BookingExtra {
  id: string;
  name: string;
  description: string;
  type: 'INSURANCE' | 'EQUIPMENT' | 'SERVICE' | 'ADD_ON';
  price: number;
  quantity: number;
  totalPrice: number;
}

export interface BookingFilter {
  status?: string[];
  paymentStatus?: string[];
  startDate?: string;
  endDate?: string;
  carId?: string;
  userId?: string;
  minAmount?: number;
  maxAmount?: number;
  pickupLocation?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'startDate' | 'totalAmount';
  sortOrder?: 'asc' | 'desc';
}

export interface BookingStats {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  pendingPayments: number;
  averageBookingValue: number;
  popularPickupLocations: LocationStat[];
  bookingsByMonth: MonthlyBookingStat[];
}

export interface LocationStat {
  location: string;
  count: number;
  percentage: number;
}

export interface MonthlyBookingStat {
  month: string;
  bookings: number;
  revenue: number;
}

// In-memory database for demo purposes
class BookingDatabase {
  private bookings: Map<string, Booking> = new Map();
  private initialized = false;

  constructor() {
    // Initialize without async operations
  }

  private async ensureInitialized() {
    if (this.initialized) return;
    
    await this.initializeDefaultBookings();
    this.initialized = true;
  }

  private async initializeDefaultBookings() {
    const defaultBookings: Booking[] = [
      {
        id: 'booking-1',
        carId: 'car-1',
        userId: 'user-1',
        startDate: '2025-08-30',
        endDate: '2025-09-02',
        pickupLocation: 'Downtown Office - 123 Main St',
        dropoffLocation: 'Downtown Office - 123 Main St',
        pickupTime: '09:00',
        dropoffTime: '18:00',
        totalAmount: 356,
        baseAmount: 267, // 3 days * $89
        taxAmount: 32,
        discountAmount: 0,
        status: 'CONFIRMED',
        paymentStatus: 'COMPLETED',
        paymentMethod: 'credit_card',
        paymentIntentId: 'pi_test_1234567890',
        notes: 'Business trip to client meeting',
        driverInfo: {
          licenseNumber: 'DL123456789',
          licenseExpiryDate: '2026-12-31',
          licenseCountry: 'USA',
          dateOfBirth: '1985-03-15',
          emergencyContactName: 'Jane Doe',
          emergencyContactPhone: '+1234567890'
        },
        emergencyContact: {
          name: 'Jane Doe',
          relationship: 'Spouse',
          phoneNumber: '+1234567890',
          email: 'jane.doe@example.com'
        },
        bookingExtras: [
          {
            id: 'extra-1',
            name: 'Full Coverage Insurance',
            description: 'Comprehensive insurance coverage',
            type: 'INSURANCE',
            price: 25,
            quantity: 3,
            totalPrice: 75
          },
          {
            id: 'extra-2',
            name: 'GPS Navigation',
            description: 'Premium GPS navigation system',
            type: 'EQUIPMENT',
            price: 5,
            quantity: 3,
            totalPrice: 15
          }
        ],
        createdAt: '2025-08-25T10:30:00Z',
        updatedAt: '2025-08-25T10:30:00Z',
      },
      {
        id: 'booking-2',
        carId: 'car-3',
        userId: 'user-1',
        startDate: '2025-09-15',
        endDate: '2025-09-20',
        pickupLocation: 'Airport Terminal 1',
        dropoffLocation: 'Airport Terminal 1',
        pickupTime: '14:00',
        dropoffTime: '12:00',
        totalAmount: 660,
        baseAmount: 550, // 5 days * $110
        taxAmount: 55,
        discountAmount: 55,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        notes: 'Weekend getaway trip',
        driverInfo: {
          licenseNumber: 'DL123456789',
          licenseExpiryDate: '2026-12-31',
          licenseCountry: 'USA',
          dateOfBirth: '1985-03-15',
          emergencyContactName: 'Jane Doe',
          emergencyContactPhone: '+1234567890'
        },
        emergencyContact: {
          name: 'Jane Doe',
          relationship: 'Spouse',
          phoneNumber: '+1234567890',
          email: 'jane.doe@example.com'
        },
        bookingExtras: [
          {
            id: 'extra-3',
            name: 'Premium Insurance',
            description: 'Premium insurance with zero deductible',
            type: 'INSURANCE',
            price: 35,
            quantity: 5,
            totalPrice: 175
          }
        ],
        createdAt: '2025-08-25T15:45:00Z',
        updatedAt: '2025-08-25T15:45:00Z',
      },
      {
        id: 'booking-3',
        carId: 'car-5',
        userId: 'admin-1',
        startDate: '2025-08-20',
        endDate: '2025-08-25',
        pickupLocation: 'Luxury Hotel Pickup',
        dropoffLocation: 'Luxury Hotel Pickup',
        pickupTime: '10:00',
        dropoffTime: '16:00',
        totalAmount: 1080,
        baseAmount: 900, // 5 days * $180
        taxAmount: 90,
        discountAmount: 90,
        status: 'COMPLETED',
        paymentStatus: 'COMPLETED',
        paymentMethod: 'credit_card',
        paymentIntentId: 'pi_test_0987654321',
        notes: 'Special occasion rental',
        driverInfo: {
          licenseNumber: 'ADM987654321',
          licenseExpiryDate: '2027-06-30',
          licenseCountry: 'USA',
          dateOfBirth: '1980-07-22',
          emergencyContactName: 'Admin Emergency',
          emergencyContactPhone: '+1987654321'
        },
        emergencyContact: {
          name: 'Admin Emergency',
          relationship: 'Business Contact',
          phoneNumber: '+1987654321',
          email: 'emergency@naslaan.com'
        },
        bookingExtras: [
          {
            id: 'extra-4',
            name: 'Chauffeur Service',
            description: 'Professional chauffeur service',
            type: 'SERVICE',
            price: 150,
            quantity: 1,
            totalPrice: 150
          },
          {
            id: 'extra-5',
            name: 'Premium Car Wash',
            description: 'Detailed car wash and detailing',
            type: 'SERVICE',
            price: 75,
            quantity: 1,
            totalPrice: 75
          }
        ],
        createdAt: '2025-08-20T08:00:00Z',
        updatedAt: '2025-08-25T16:00:00Z',
      }
    ];

    // Initialize bookings in database
    defaultBookings.forEach(booking => {
      this.bookings.set(booking.id, booking);
    });
  }

  async getAllBookings(filters?: BookingFilter): Promise<Booking[]> {
    await this.ensureInitialized();
    let bookings = Array.from(this.bookings.values());

    if (filters) {
      bookings = this.applyFilters(bookings, filters);
    }

    return bookings;
  }

  async getBookingById(id: string): Promise<Booking | null> {
    await this.ensureInitialized();
    return this.bookings.get(id) || null;
  }

  async getUserBookings(userId: string, filters?: BookingFilter): Promise<Booking[]> {
    await this.ensureInitialized();
    let bookings = Array.from(this.bookings.values()).filter(b => b.userId === userId);

    if (filters) {
      bookings = this.applyFilters(bookings, filters);
    }

    return bookings;
  }

  async createBooking(bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Promise<Booking> {
    await this.ensureInitialized();
    const id = `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const booking: Booking = {
      ...bookingData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.bookings.set(id, booking);
    return booking;
  }

  async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | null> {
    await this.ensureInitialized();
    const booking = this.bookings.get(id);
    if (!booking) return null;

    const updatedBooking = {
      ...booking,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async cancelBooking(id: string, reason: string, cancellationFee: number = 0): Promise<Booking | null> {
    await this.ensureInitialized();
    const booking = this.bookings.get(id);
    if (!booking) return null;

    const refundAmount = booking.totalAmount - cancellationFee;
    
    const updatedBooking = {
      ...booking,
      status: 'CANCELLED' as const,
      cancelReason: reason,
      cancellationFee,
      refundAmount,
      updatedAt: new Date().toISOString(),
    };

    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async getBookingStats(filters?: { startDate?: string; endDate?: string }): Promise<BookingStats> {
    await this.ensureInitialized();
    let bookings = Array.from(this.bookings.values());

    if (filters?.startDate || filters?.endDate) {
      bookings = bookings.filter(booking => {
        const bookingDate = new Date(booking.createdAt);
        if (filters.startDate && bookingDate < new Date(filters.startDate)) return false;
        if (filters.endDate && bookingDate > new Date(filters.endDate)) return false;
        return true;
      });
    }

    const totalBookings = bookings.length;
    const activeBookings = bookings.filter(b => b.status === 'ACTIVE').length;
    const completedBookings = bookings.filter(b => b.status === 'COMPLETED').length;
    const cancelledBookings = bookings.filter(b => b.status === 'CANCELLED').length;
    const totalRevenue = bookings
      .filter(b => b.paymentStatus === 'COMPLETED')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const pendingPayments = bookings
      .filter(b => b.paymentStatus === 'PENDING')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const averageBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0;

    // Calculate popular pickup locations
    const locationCounts = new Map<string, number>();
    bookings.forEach(booking => {
      const location = booking.pickupLocation;
      locationCounts.set(location, (locationCounts.get(location) || 0) + 1);
    });

    const popularPickupLocations: LocationStat[] = Array.from(locationCounts.entries())
      .map(([location, count]) => ({
        location,
        count,
        percentage: (count / totalBookings) * 100
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Calculate monthly booking stats (simplified)
    const bookingsByMonth: MonthlyBookingStat[] = [
      { month: '2025-08', bookings: bookings.filter(b => b.createdAt.startsWith('2025-08')).length, revenue: totalRevenue * 0.6 },
      { month: '2025-09', bookings: bookings.filter(b => b.createdAt.startsWith('2025-09')).length, revenue: totalRevenue * 0.4 },
    ];

    return {
      totalBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      totalRevenue,
      pendingPayments,
      averageBookingValue,
      popularPickupLocations,
      bookingsByMonth
    };
  }

  private applyFilters(bookings: Booking[], filters: BookingFilter): Booking[] {
    let filtered = bookings;

    if (filters.status && filters.status.length > 0) {
      filtered = filtered.filter(b => filters.status!.includes(b.status));
    }

    if (filters.paymentStatus && filters.paymentStatus.length > 0) {
      filtered = filtered.filter(b => filters.paymentStatus!.includes(b.paymentStatus));
    }

    if (filters.startDate) {
      filtered = filtered.filter(b => new Date(b.startDate) >= new Date(filters.startDate!));
    }

    if (filters.endDate) {
      filtered = filtered.filter(b => new Date(b.endDate) <= new Date(filters.endDate!));
    }

    if (filters.carId) {
      filtered = filtered.filter(b => b.carId === filters.carId);
    }

    if (filters.userId) {
      filtered = filtered.filter(b => b.userId === filters.userId);
    }

    if (filters.minAmount) {
      filtered = filtered.filter(b => b.totalAmount >= filters.minAmount!);
    }

    if (filters.maxAmount) {
      filtered = filtered.filter(b => b.totalAmount <= filters.maxAmount!);
    }

    if (filters.pickupLocation) {
      filtered = filtered.filter(b => 
        b.pickupLocation.toLowerCase().includes(filters.pickupLocation!.toLowerCase())
      );
    }

    // Sort results
    if (filters.sortBy) {
      filtered.sort((a, b) => {
        let aValue: any, bValue: any;
        
        switch (filters.sortBy) {
          case 'createdAt':
            aValue = new Date(a.createdAt);
            bValue = new Date(b.createdAt);
            break;
          case 'startDate':
            aValue = new Date(a.startDate);
            bValue = new Date(b.startDate);
            break;
          case 'totalAmount':
            aValue = a.totalAmount;
            bValue = b.totalAmount;
            break;
          default:
            return 0;
        }

        if (filters.sortOrder === 'desc') {
          return bValue > aValue ? 1 : -1;
        } else {
          return aValue > bValue ? 1 : -1;
        }
      });
    }

    // Apply pagination
    if (filters.offset || filters.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || filtered.length;
      filtered = filtered.slice(offset, offset + limit);
    }

    return filtered;
  }
}

// Export singleton instance
export const bookingDb = new BookingDatabase();

// Export types for use in other files
export type { BookingFilter };