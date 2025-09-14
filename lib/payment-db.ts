/**
 * Payment Database Model and Mock Storage
 * Provides comprehensive payment management functionality
 */

export interface Payment {
  id: string;
  bookingId: string;
  userId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'BANK_TRANSFER' | 'APPLE_PAY' | 'GOOGLE_PAY';
  paymentIntentId?: string;
  transactionId?: string;
  gatewayProvider: 'STRIPE' | 'PAYPAL' | 'SQUARE' | 'MOCK';
  gatewayResponse?: any;
  paymentDetails: PaymentDetails;
  refunds: PaymentRefund[];
  fees: PaymentFee[];
  metadata?: Record<string, any>;
  failureReason?: string;
  processingAttempts: number;
  lastAttemptAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDetails {
  cardLast4?: string;
  cardBrand?: string;
  cardExpMonth?: number;
  cardExpYear?: number;
  billingAddress?: BillingAddress;
  customerEmail?: string;
  customerName?: string;
}

export interface BillingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentRefund {
  id: string;
  amount: number;
  reason: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  refundId?: string;
  processedAt?: string;
  createdAt: string;
}

export interface PaymentFee {
  type: 'PROCESSING' | 'PLATFORM' | 'GATEWAY' | 'TAX';
  amount: number;
  description: string;
}

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  clientSecret: string;
  status: 'REQUIRES_PAYMENT_METHOD' | 'REQUIRES_CONFIRMATION' | 'REQUIRES_ACTION' | 'PROCESSING' | 'SUCCEEDED' | 'CANCELLED';
  paymentMethodTypes: string[];
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
    funding: string;
  };
  billingDetails?: {
    name?: string;
    email?: string;
    address?: BillingAddress;
  };
}

export interface PaymentStats {
  totalPayments: number;
  completedPayments: number;
  failedPayments: number;
  refundedPayments: number;
  totalRevenue: number;
  totalRefunds: number;
  averagePaymentAmount: number;
  paymentMethodBreakdown: MethodStat[];
  monthlyRevenue: MonthlyRevenueStat[];
  topCustomers: CustomerRevenueStat[];
}

export interface MethodStat {
  method: string;
  count: number;
  amount: number;
  percentage: number;
}

export interface MonthlyRevenueStat {
  month: string;
  revenue: number;
  paymentCount: number;
  averageAmount: number;
}

export interface CustomerRevenueStat {
  userId: string;
  customerName: string;
  totalAmount: number;
  paymentCount: number;
}

// In-memory database for demo purposes
class PaymentDatabase {
  private payments: Map<string, Payment> = new Map();
  private paymentIntents: Map<string, PaymentIntent> = new Map();
  private initialized = false;

  constructor() {
    // Initialize without async operations
  }

  private async ensureInitialized() {
    if (this.initialized) return;
    
    await this.initializeDefaultPayments();
    this.initialized = true;
  }

  private async initializeDefaultPayments() {
    const defaultPayments: Payment[] = [
      {
        id: 'payment-1',
        bookingId: 'booking-1',
        userId: 'user-1',
        amount: 356,
        currency: 'USD',
        status: 'COMPLETED',
        paymentMethod: 'CREDIT_CARD',
        paymentIntentId: 'pi_test_1234567890',
        transactionId: 'txn_1234567890',
        gatewayProvider: 'STRIPE',
        gatewayResponse: {
          id: 'pi_test_1234567890',
          status: 'succeeded',
          amount: 35600,
          currency: 'usd'
        },
        paymentDetails: {
          cardLast4: '4242',
          cardBrand: 'visa',
          cardExpMonth: 12,
          cardExpYear: 2025,
          billingAddress: {
            line1: '123 Main St',
            city: 'New York',
            state: 'NY',
            postalCode: '10001',
            country: 'US'
          },
          customerEmail: 'user1@example.com',
          customerName: 'John Doe'
        },
        refunds: [],
        fees: [
          {
            type: 'PROCESSING',
            amount: 10.68,
            description: 'Stripe processing fee (3%)'
          },
          {
            type: 'PLATFORM',
            amount: 17.80,
            description: 'Platform fee (5%)'
          }
        ],
        metadata: {
          bookingType: 'business',
          source: 'web'
        },
        processingAttempts: 1,
        completedAt: '2025-08-25T10:35:00Z',
        createdAt: '2025-08-25T10:30:00Z',
        updatedAt: '2025-08-25T10:35:00Z',
      },
      {
        id: 'payment-2',
        bookingId: 'booking-2',
        userId: 'user-1',
        amount: 660,
        currency: 'USD',
        status: 'PENDING',
        paymentMethod: 'CREDIT_CARD',
        paymentIntentId: 'pi_test_0987654321',
        gatewayProvider: 'STRIPE',
        paymentDetails: {
          customerEmail: 'user1@example.com',
          customerName: 'John Doe'
        },
        refunds: [],
        fees: [
          {
            type: 'PROCESSING',
            amount: 19.80,
            description: 'Stripe processing fee (3%)'
          },
          {
            type: 'PLATFORM',
            amount: 33.00,
            description: 'Platform fee (5%)'
          }
        ],
        metadata: {
          bookingType: 'leisure',
          source: 'web'
        },
        processingAttempts: 0,
        createdAt: '2025-08-25T15:45:00Z',
        updatedAt: '2025-08-25T15:45:00Z',
      },
      {
        id: 'payment-3',
        bookingId: 'booking-3',
        userId: 'admin-1',
        amount: 1080,
        currency: 'USD',
        status: 'COMPLETED',
        paymentMethod: 'CREDIT_CARD',
        paymentIntentId: 'pi_test_1357924680',
        transactionId: 'txn_1357924680',
        gatewayProvider: 'STRIPE',
        gatewayResponse: {
          id: 'pi_test_1357924680',
          status: 'succeeded',
          amount: 108000,
          currency: 'usd'
        },
        paymentDetails: {
          cardLast4: '0005',
          cardBrand: 'mastercard',
          cardExpMonth: 8,
          cardExpYear: 2026,
          billingAddress: {
            line1: '456 Admin Ave',
            city: 'Los Angeles',
            state: 'CA',
            postalCode: '90210',
            country: 'US'
          },
          customerEmail: 'admin@naslaan.com',
          customerName: 'Admin User'
        },
        refunds: [
          {
            id: 'refund-1',
            amount: 150,
            reason: 'Service upgrade refund',
            status: 'COMPLETED',
            refundId: 'ref_test_123',
            processedAt: '2025-08-25T18:00:00Z',
            createdAt: '2025-08-25T17:30:00Z'
          }
        ],
        fees: [
          {
            type: 'PROCESSING',
            amount: 32.40,
            description: 'Stripe processing fee (3%)'
          },
          {
            type: 'PLATFORM',
            amount: 54.00,
            description: 'Platform fee (5%)'
          }
        ],
        metadata: {
          bookingType: 'premium',
          source: 'admin_panel'
        },
        processingAttempts: 1,
        completedAt: '2025-08-25T16:10:00Z',
        createdAt: '2025-08-25T16:00:00Z',
        updatedAt: '2025-08-25T18:00:00Z',
      }
    ];

    // Initialize payments in database
    defaultPayments.forEach(payment => {
      this.payments.set(payment.id, payment);
    });
  }

  async getAllPayments(filters?: {
    status?: string[];
    paymentMethod?: string[];
    startDate?: string;
    endDate?: string;
    userId?: string;
    bookingId?: string;
    minAmount?: number;
    maxAmount?: number;
    limit?: number;
    offset?: number;
  }): Promise<Payment[]> {
    await this.ensureInitialized();
    let payments = Array.from(this.payments.values());

    if (filters) {
      payments = this.applyFilters(payments, filters);
    }

    return payments;
  }

  async getPaymentById(id: string): Promise<Payment | null> {
    await this.ensureInitialized();
    return this.payments.get(id) || null;
  }

  async getUserPayments(userId: string, filters?: any): Promise<Payment[]> {
    await this.ensureInitialized();
    let payments = Array.from(this.payments.values()).filter(p => p.userId === userId);

    if (filters) {
      payments = this.applyFilters(payments, filters);
    }

    return payments;
  }

  async createPayment(paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Payment> {
    await this.ensureInitialized();
    const id = `payment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const payment: Payment = {
      ...paymentData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment | null> {
    await this.ensureInitialized();
    const payment = this.payments.get(id);
    if (!payment) return null;

    const updatedPayment = {
      ...payment,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.payments.set(id, updatedPayment);
    return updatedPayment;
  }

  async createPaymentIntent(data: {
    amount: number;
    currency: string;
    paymentMethodTypes: string[];
    metadata?: Record<string, any>;
  }): Promise<PaymentIntent> {
    const id = `pi_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const clientSecret = `${id}_secret_${Math.random().toString(36).substr(2, 16)}`;
    
    const paymentIntent: PaymentIntent = {
      id,
      amount: data.amount,
      currency: data.currency,
      clientSecret,
      status: 'REQUIRES_PAYMENT_METHOD',
      paymentMethodTypes: data.paymentMethodTypes,
      metadata: data.metadata,
      createdAt: new Date().toISOString(),
    };

    this.paymentIntents.set(id, paymentIntent);
    return paymentIntent;
  }

  async confirmPaymentIntent(paymentIntentId: string, paymentMethodData: any): Promise<Payment> {
    const intent = this.paymentIntents.get(paymentIntentId);
    if (!intent) {
      throw new Error('Payment intent not found');
    }

    // Simulate payment processing
    const isSuccessful = Math.random() > 0.1; // 90% success rate

    if (!isSuccessful) {
      throw new Error('Payment failed');
    }

    // Create payment record
    const payment = await this.createPayment({
      bookingId: intent.metadata?.bookingId || '',
      userId: intent.metadata?.userId || '',
      amount: intent.amount / 100, // Convert from cents
      currency: intent.currency.toUpperCase(),
      status: 'COMPLETED',
      paymentMethod: 'CREDIT_CARD',
      paymentIntentId: intent.id,
      transactionId: `txn_${Date.now()}`,
      gatewayProvider: 'STRIPE',
      gatewayResponse: {
        id: intent.id,
        status: 'succeeded',
        amount: intent.amount,
        currency: intent.currency
      },
      paymentDetails: {
        cardLast4: paymentMethodData.cardLast4 || '4242',
        cardBrand: paymentMethodData.cardBrand || 'visa',
        cardExpMonth: paymentMethodData.expMonth || 12,
        cardExpYear: paymentMethodData.expYear || 2025,
        customerEmail: intent.metadata?.customerEmail || '',
        customerName: intent.metadata?.customerName || ''
      },
      refunds: [],
      fees: [
        {
          type: 'PROCESSING',
          amount: (intent.amount / 100) * 0.03,
          description: 'Stripe processing fee (3%)'
        },
        {
          type: 'PLATFORM',
          amount: (intent.amount / 100) * 0.05,
          description: 'Platform fee (5%)'
        }
      ],
      metadata: intent.metadata,
      processingAttempts: 1,
      completedAt: new Date().toISOString()
    });

    return payment;
  }

  async refundPayment(paymentId: string, amount: number, reason: string): Promise<PaymentRefund> {
    const payment = await this.getPaymentById(paymentId);
    if (!payment) {
      throw new Error('Payment not found');
    }

    if (payment.status !== 'COMPLETED') {
      throw new Error('Cannot refund non-completed payment');
    }

    const refund: PaymentRefund = {
      id: `refund-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      amount,
      reason,
      status: 'COMPLETED',
      refundId: `ref_test_${Date.now()}`,
      processedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    payment.refunds.push(refund);
    
    // Update payment status if fully refunded
    const totalRefunded = payment.refunds.reduce((sum, r) => sum + r.amount, 0);
    if (totalRefunded >= payment.amount) {
      payment.status = 'REFUNDED';
    } else {
      payment.status = 'PARTIALLY_REFUNDED';
    }

    payment.updatedAt = new Date().toISOString();
    this.payments.set(paymentId, payment);

    return refund;
  }

  async getPaymentStats(filters?: { startDate?: string; endDate?: string }): Promise<PaymentStats> {
    await this.ensureInitialized();
    let payments = Array.from(this.payments.values());

    if (filters?.startDate || filters?.endDate) {
      payments = payments.filter(payment => {
        const paymentDate = new Date(payment.createdAt);
        if (filters.startDate && paymentDate < new Date(filters.startDate)) return false;
        if (filters.endDate && paymentDate > new Date(filters.endDate)) return false;
        return true;
      });
    }

    const totalPayments = payments.length;
    const completedPayments = payments.filter(p => p.status === 'COMPLETED').length;
    const failedPayments = payments.filter(p => p.status === 'FAILED').length;
    const refundedPayments = payments.filter(p => p.status === 'REFUNDED' || p.status === 'PARTIALLY_REFUNDED').length;
    
    const totalRevenue = payments
      .filter(p => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + p.amount, 0);
    
    const totalRefunds = payments
      .reduce((sum, p) => sum + p.refunds.reduce((refundSum, r) => refundSum + r.amount, 0), 0);
    
    const averagePaymentAmount = completedPayments > 0 ? totalRevenue / completedPayments : 0;

    // Payment method breakdown
    const methodCounts = new Map<string, { count: number; amount: number }>();
    payments.forEach(payment => {
      const method = payment.paymentMethod;
      const current = methodCounts.get(method) || { count: 0, amount: 0 };
      methodCounts.set(method, {
        count: current.count + 1,
        amount: current.amount + (payment.status === 'COMPLETED' ? payment.amount : 0)
      });
    });

    const paymentMethodBreakdown: MethodStat[] = Array.from(methodCounts.entries())
      .map(([method, data]) => ({
        method,
        count: data.count,
        amount: data.amount,
        percentage: (data.count / totalPayments) * 100
      }));

    // Monthly revenue (simplified)
    const monthlyRevenue: MonthlyRevenueStat[] = [
      {
        month: '2025-08',
        revenue: totalRevenue * 0.8,
        paymentCount: Math.floor(totalPayments * 0.8),
        averageAmount: averagePaymentAmount
      },
      {
        month: '2025-09',
        revenue: totalRevenue * 0.2,
        paymentCount: Math.floor(totalPayments * 0.2),
        averageAmount: averagePaymentAmount
      }
    ];

    // Top customers (simplified)
    const customerRevenue = new Map<string, { name: string; amount: number; count: number }>();
    payments
      .filter(p => p.status === 'COMPLETED')
      .forEach(payment => {
        const current = customerRevenue.get(payment.userId) || {
          name: payment.paymentDetails.customerName || 'Unknown',
          amount: 0,
          count: 0
        };
        customerRevenue.set(payment.userId, {
          name: current.name,
          amount: current.amount + payment.amount,
          count: current.count + 1
        });
      });

    const topCustomers: CustomerRevenueStat[] = Array.from(customerRevenue.entries())
      .map(([userId, data]) => ({
        userId,
        customerName: data.name,
        totalAmount: data.amount,
        paymentCount: data.count
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 10);

    return {
      totalPayments,
      completedPayments,
      failedPayments,
      refundedPayments,
      totalRevenue,
      totalRefunds,
      averagePaymentAmount,
      paymentMethodBreakdown,
      monthlyRevenue,
      topCustomers
    };
  }

  private applyFilters(payments: Payment[], filters: any): Payment[] {
    let filtered = payments;

    if (filters.status && filters.status.length > 0) {
      filtered = filtered.filter(p => filters.status.includes(p.status));
    }

    if (filters.paymentMethod && filters.paymentMethod.length > 0) {
      filtered = filtered.filter(p => filters.paymentMethod.includes(p.paymentMethod));
    }

    if (filters.startDate) {
      filtered = filtered.filter(p => new Date(p.createdAt) >= new Date(filters.startDate));
    }

    if (filters.endDate) {
      filtered = filtered.filter(p => new Date(p.createdAt) <= new Date(filters.endDate));
    }

    if (filters.userId) {
      filtered = filtered.filter(p => p.userId === filters.userId);
    }

    if (filters.bookingId) {
      filtered = filtered.filter(p => p.bookingId === filters.bookingId);
    }

    if (filters.minAmount) {
      filtered = filtered.filter(p => p.amount >= filters.minAmount);
    }

    if (filters.maxAmount) {
      filtered = filtered.filter(p => p.amount <= filters.maxAmount);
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
export const paymentDb = new PaymentDatabase();