/**
 * Database Initializer
 * Ensures all database modules are properly initialized
 */

import { carDb } from './car-db';
import { bookingDb } from './booking-db';
import { paymentDb } from './payment-db';
import { userDb } from './user-db';
import { aiEngine } from './ai-engine';

class DatabaseInitializer {
  private static instance: DatabaseInitializer;
  private initialized = false;

  private constructor() {}

  static getInstance(): DatabaseInitializer {
    if (!DatabaseInitializer.instance) {
      DatabaseInitializer.instance = new DatabaseInitializer();
    }
    return DatabaseInitializer.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    console.log('🔄 Initializing database modules...');

    try {
      // Initialize all database modules
      await Promise.all([
        this.initializeCarDb(),
        this.initializeBookingDb(),
        this.initializePaymentDb(),
        this.initializeUserDb(),
        this.initializeAIEngine()
      ]);

      this.initialized = true;
      console.log('✅ All database modules initialized successfully');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  }

  private async initializeCarDb(): Promise<void> {
    try {
      // Test car database operations
      const cars = await carDb.getAllCars();
      console.log(`  ✅ Car DB: ${cars.length} cars loaded`);
    } catch (error) {
      console.error('  ❌ Car DB initialization failed:', error);
      throw error;
    }
  }

  private async initializeBookingDb(): Promise<void> {
    try {
      // Test booking database operations
      const bookings = await bookingDb.getAllBookings();
      console.log(`  ✅ Booking DB: ${bookings.length} bookings loaded`);
    } catch (error) {
      console.error('  ❌ Booking DB initialization failed:', error);
      throw error;
    }
  }

  private async initializePaymentDb(): Promise<void> {
    try {
      // Test payment database operations
      const payments = await paymentDb.getAllPayments();
      console.log(`  ✅ Payment DB: ${payments.length} payments loaded`);
    } catch (error) {
      console.error('  ❌ Payment DB initialization failed:', error);
      throw error;
    }
  }

  private async initializeUserDb(): Promise<void> {
    try {
      // Test user database operations
      const users = await userDb.getAllUsers();
      console.log(`  ✅ User DB: ${users.length} users loaded`);
    } catch (error) {
      console.error('  ❌ User DB initialization failed:', error);
      throw error;
    }
  }

  private async initializeAIEngine(): Promise<void> {
    try {
      // Test AI engine operations
      const cars = await carDb.getAllCars();
      if (cars.length > 0) {
        const recommendations = await aiEngine.getPersonalizedRecommendations(
          'dev-user-001',
          cars.slice(0, 5),
          [],
          undefined,
          3
        );
        console.log(`  ✅ AI Engine: ${recommendations.length} recommendations generated`);
      } else {
        console.log('  ✅ AI Engine: No cars available for recommendations');
      }
    } catch (error) {
      console.error('  ❌ AI Engine initialization failed:', error);
      throw error;
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }
}

// Export singleton instance
export const databaseInitializer = DatabaseInitializer.getInstance();

// Initialize on module load
if (typeof window === 'undefined') {
  // Server-side initialization
  databaseInitializer.initialize().catch(console.error);
}
