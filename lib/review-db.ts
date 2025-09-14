/**
 * Review and Rating Database Model
 * Provides comprehensive review functionality for cars and user feedback
 */

export interface Review {
  id: string;
  userId: string;
  carId: string;
  bookingId: string;
  rating: number; // 1-5 stars
  title: string;
  comment: string;
  pros: string[];
  cons: string[];
  categories: ReviewCategories;
  isVerified: boolean; // Based on completed booking
  isPublished: boolean;
  isReported: boolean;
  reportReasons: string[];
  helpfulVotes: number;
  notHelpfulVotes: number;
  adminResponse?: AdminResponse;
  images: string[]; // Review image URLs
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface ReviewCategories {
  comfort: number; // 1-5
  performance: number; // 1-5
  fuelEfficiency: number; // 1-5
  cleanliness: number; // 1-5
  value: number; // 1-5
  features: number; // 1-5
}

export interface AdminResponse {
  adminId: string;
  adminName: string;
  message: string;
  createdAt: string;
}

export interface ReviewVote {
  id: string;
  reviewId: string;
  userId: string;
  voteType: 'HELPFUL' | 'NOT_HELPFUL';
  createdAt: string;
}

export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: Record<string, number>; // 1-5 stars count
  categoryAverages: ReviewCategories;
  verifiedReviewsCount: number;
  verifiedPercentage: number;
  recentTrend: 'up' | 'down' | 'stable';
  monthlyStats: MonthlyReviewStats[];
  topReviewers: TopReviewer[];
}

export interface MonthlyReviewStats {
  month: string;
  count: number;
  averageRating: number;
  verifiedCount: number;
}

export interface TopReviewer {
  userId: string;
  userName: string;
  reviewCount: number;
  averageRating: number;
  helpfulVotes: number;
}

export interface CarReviewSummary {
  carId: string;
  totalReviews: number;
  averageRating: number;
  ratingDistribution: Record<string, number>;
  categoryAverages: ReviewCategories;
  recentReviews: Review[];
  verifiedPercentage: number;
  recommendationRate: number;
}

// In-memory database for demo purposes
class ReviewDatabase {
  private reviews: Map<string, Review> = new Map();
  private votes: Map<string, ReviewVote> = new Map();
  private initialized = false;

  constructor() {
    // Initialize without async operations
  }

  private async ensureInitialized() {
    if (this.initialized) return;
    
    await this.initializeDefaultReviews();
    this.initialized = true;
  }

  private async initializeDefaultReviews() {
    const defaultReviews: Review[] = [
      {
        id: 'review-1',
        userId: 'user-1',
        carId: 'car-1',
        bookingId: 'booking-1',
        rating: 5,
        title: 'Excellent BMW X5 Experience',
        comment: 'Amazing car with great performance and comfort. The pickup was smooth and the car was in perfect condition. Highly recommend for business trips.',
        pros: ['Excellent performance', 'Very comfortable', 'Clean interior', 'Smooth pickup process'],
        cons: ['Fuel consumption could be better'],
        categories: {
          comfort: 5,
          performance: 5,
          fuelEfficiency: 3,
          cleanliness: 5,
          value: 4,
          features: 5
        },
        isVerified: true,
        isPublished: true,
        isReported: false,
        reportReasons: [],
        helpfulVotes: 12,
        notHelpfulVotes: 1,
        images: [],
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'review-2',
        userId: 'user-1',
        carId: 'car-3',
        bookingId: 'booking-2',
        rating: 4,
        title: 'Great Tesla Model S',
        comment: 'Loved the electric experience. The car is silent and has great acceleration. Charging was convenient with the provided map.',
        pros: ['Silent operation', 'Amazing acceleration', 'Eco-friendly', 'Advanced features'],
        cons: ['Charging planning needed', 'Limited range for long trips'],
        categories: {
          comfort: 4,
          performance: 5,
          fuelEfficiency: 5,
          cleanliness: 4,
          value: 4,
          features: 5
        },
        isVerified: true,
        isPublished: true,
        isReported: false,
        reportReasons: [],
        helpfulVotes: 8,
        notHelpfulVotes: 0,
        images: [],
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'review-3',
        userId: 'admin-1',
        carId: 'car-2',
        bookingId: 'booking-3',
        rating: 5,
        title: 'Outstanding Mercedes C-Class',
        comment: 'Perfect for business meetings. The luxury interior and smooth ride made a great impression. Professional service from start to finish.',
        pros: ['Luxury interior', 'Smooth ride', 'Professional service', 'Great for business'],
        cons: [],
        categories: {
          comfort: 5,
          performance: 4,
          fuelEfficiency: 4,
          cleanliness: 5,
          value: 5,
          features: 5
        },
        isVerified: true,
        isPublished: true,
        isReported: false,
        reportReasons: [],
        helpfulVotes: 15,
        notHelpfulVotes: 0,
        adminResponse: {
          adminId: 'admin-1',
          adminName: 'Customer Service',
          message: 'Thank you for your wonderful review! We\'re thrilled you had a great experience.',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        images: [],
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    defaultReviews.forEach(review => {
      this.reviews.set(review.id, review);
    });

    // Initialize sample votes
    const defaultVotes: ReviewVote[] = [
      {
        id: 'vote-1',
        reviewId: 'review-1',
        userId: 'admin-1',
        voteType: 'HELPFUL',
        createdAt: new Date().toISOString()
      },
      {
        id: 'vote-2',
        reviewId: 'review-2',
        userId: 'admin-1',
        voteType: 'HELPFUL',
        createdAt: new Date().toISOString()
      }
    ];

    defaultVotes.forEach(vote => {
      this.votes.set(vote.id, vote);
    });
  }

  // Review CRUD operations
  async createReview(reviewData: Omit<Review, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt'>): Promise<Review> {
    await this.ensureInitialized();
    const id = `review-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const review: Review = {
      ...reviewData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt: reviewData.isPublished ? new Date().toISOString() : undefined
    };

    this.reviews.set(id, review);
    return review;
  }

  async getReviewById(id: string): Promise<Review | null> {
    await this.ensureInitialized();
    return this.reviews.get(id) || null;
  }

  async getUserReviews(userId: string, filters?: {
    carId?: string;
    isPublished?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<Review[]> {
    await this.ensureInitialized();
    let reviews = Array.from(this.reviews.values())
      .filter(r => r.userId === userId);

    if (filters) {
      if (filters.carId) {
        reviews = reviews.filter(r => r.carId === filters.carId);
      }
      if (filters.isPublished !== undefined) {
        reviews = reviews.filter(r => r.isPublished === filters.isPublished);
      }
    }

    // Sort by creation date (newest first)
    reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Apply pagination
    if (filters?.offset || filters?.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || reviews.length;
      reviews = reviews.slice(offset, offset + limit);
    }

    return reviews;
  }

  async getCarReviews(carId: string, filters?: {
    isPublished?: boolean;
    isVerified?: boolean;
    minRating?: number;
    maxRating?: number;
    sortBy?: 'date' | 'rating' | 'helpful';
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<Review[]> {
    await this.ensureInitialized();
    let reviews = Array.from(this.reviews.values())
      .filter(r => r.carId === carId);

    if (filters) {
      if (filters.isPublished !== undefined) {
        reviews = reviews.filter(r => r.isPublished === filters.isPublished);
      }
      if (filters.isVerified !== undefined) {
        reviews = reviews.filter(r => r.isVerified === filters.isVerified);
      }
      if (filters.minRating) {
        reviews = reviews.filter(r => r.rating >= filters.minRating!);
      }
      if (filters.maxRating) {
        reviews = reviews.filter(r => r.rating <= filters.maxRating!);
      }
    }

    // Apply sorting
    const sortBy = filters?.sortBy || 'date';
    const sortOrder = filters?.sortOrder || 'desc';
    
    reviews.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'rating':
          aValue = a.rating;
          bValue = b.rating;
          break;
        case 'helpful':
          aValue = a.helpfulVotes - a.notHelpfulVotes;
          bValue = b.helpfulVotes - b.notHelpfulVotes;
          break;
        case 'date':
        default:
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    // Apply pagination
    if (filters?.offset || filters?.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || reviews.length;
      reviews = reviews.slice(offset, offset + limit);
    }

    return reviews;
  }

  async updateReview(id: string, updates: Partial<Review>): Promise<Review | null> {
    const review = this.reviews.get(id);
    if (!review) return null;

    const updatedReview = {
      ...review,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    // Set published date if being published
    if (updates.isPublished && !review.isPublished) {
      updatedReview.publishedAt = new Date().toISOString();
    }

    this.reviews.set(id, updatedReview);
    return updatedReview;
  }

  async deleteReview(id: string): Promise<boolean> {
    return this.reviews.delete(id);
  }

  // Voting system
  async voteOnReview(reviewId: string, userId: string, voteType: 'HELPFUL' | 'NOT_HELPFUL'): Promise<boolean> {
    // Check if user already voted
    const existingVote = Array.from(this.votes.values())
      .find(v => v.reviewId === reviewId && v.userId === userId);

    if (existingVote) {
      // Update existing vote
      existingVote.voteType = voteType;
      this.votes.set(existingVote.id, existingVote);
    } else {
      // Create new vote
      const voteId = `vote-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const vote: ReviewVote = {
        id: voteId,
        reviewId,
        userId,
        voteType,
        createdAt: new Date().toISOString()
      };
      this.votes.set(voteId, vote);
    }

    // Update review vote counts
    await this.updateReviewVoteCounts(reviewId);
    return true;
  }

  private async updateReviewVoteCounts(reviewId: string) {
    const review = this.reviews.get(reviewId);
    if (!review) return;

    const reviewVotes = Array.from(this.votes.values())
      .filter(v => v.reviewId === reviewId);

    review.helpfulVotes = reviewVotes.filter(v => v.voteType === 'HELPFUL').length;
    review.notHelpfulVotes = reviewVotes.filter(v => v.voteType === 'NOT_HELPFUL').length;

    this.reviews.set(reviewId, review);
  }

  // Analytics and statistics
  async getCarReviewSummary(carId: string): Promise<CarReviewSummary> {
    await this.ensureInitialized();
    const reviews = await this.getCarReviews(carId, { isPublished: true });

    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0 
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews 
      : 0;

    // Rating distribution
    const ratingDistribution = reviews.reduce((acc, review) => {
      acc[review.rating.toString()] = (acc[review.rating.toString()] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Category averages
    const categoryAverages: ReviewCategories = {
      comfort: 0,
      performance: 0,
      fuelEfficiency: 0,
      cleanliness: 0,
      value: 0,
      features: 0
    };

    if (totalReviews > 0) {
      Object.keys(categoryAverages).forEach(category => {
        categoryAverages[category as keyof ReviewCategories] = 
          reviews.reduce((sum, r) => sum + r.categories[category as keyof ReviewCategories], 0) / totalReviews;
      });
    }

    const verifiedCount = reviews.filter(r => r.isVerified).length;
    const verifiedPercentage = totalReviews > 0 ? (verifiedCount / totalReviews) * 100 : 0;

    // Recommendation rate (4+ stars)
    const recommendations = reviews.filter(r => r.rating >= 4).length;
    const recommendationRate = totalReviews > 0 ? (recommendations / totalReviews) * 100 : 0;

    // Recent reviews (last 5)
    const recentReviews = reviews.slice(0, 5);

    return {
      carId,
      totalReviews,
      averageRating,
      ratingDistribution,
      categoryAverages,
      recentReviews,
      verifiedPercentage,
      recommendationRate
    };
  }

  async getReviewStats(): Promise<ReviewStats> {
    await this.ensureInitialized();
    const allReviews = Array.from(this.reviews.values())
      .filter(r => r.isPublished);

    const totalReviews = allReviews.length;
    const averageRating = totalReviews > 0 
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews 
      : 0;

    // Rating distribution
    const ratingDistribution = allReviews.reduce((acc, review) => {
      acc[review.rating.toString()] = (acc[review.rating.toString()] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Category averages
    const categoryAverages: ReviewCategories = {
      comfort: 0,
      performance: 0,
      fuelEfficiency: 0,
      cleanliness: 0,
      value: 0,
      features: 0
    };

    if (totalReviews > 0) {
      Object.keys(categoryAverages).forEach(category => {
        categoryAverages[category as keyof ReviewCategories] = 
          allReviews.reduce((sum, r) => sum + r.categories[category as keyof ReviewCategories], 0) / totalReviews;
      });
    }

    const verifiedReviewsCount = allReviews.filter(r => r.isVerified).length;
    const verifiedPercentage = totalReviews > 0 ? (verifiedReviewsCount / totalReviews) * 100 : 0;

    // Recent trend (simple implementation)
    const recentTrend: 'up' | 'down' | 'stable' = 'stable';

    // Monthly stats (last 6 months)
    const monthlyStats: MonthlyReviewStats[] = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      const monthKey = date.toISOString().substr(0, 7);
      
      const monthReviews = allReviews.filter(r => r.createdAt.startsWith(monthKey));
      
      return {
        month: monthKey,
        count: monthReviews.length,
        averageRating: monthReviews.length > 0 
          ? monthReviews.reduce((sum, r) => sum + r.rating, 0) / monthReviews.length 
          : 0,
        verifiedCount: monthReviews.filter(r => r.isVerified).length
      };
    });

    // Top reviewers
    const userReviewCounts = new Map<string, { count: number; totalRating: number; helpfulVotes: number }>();
    allReviews.forEach(review => {
      const current = userReviewCounts.get(review.userId) || { count: 0, totalRating: 0, helpfulVotes: 0 };
      userReviewCounts.set(review.userId, {
        count: current.count + 1,
        totalRating: current.totalRating + review.rating,
        helpfulVotes: current.helpfulVotes + review.helpfulVotes
      });
    });

    const topReviewers: TopReviewer[] = Array.from(userReviewCounts.entries())
      .map(([userId, data]) => ({
        userId,
        userName: 'User', // Would fetch from user DB in real implementation
        reviewCount: data.count,
        averageRating: data.totalRating / data.count,
        helpfulVotes: data.helpfulVotes
      }))
      .sort((a, b) => b.reviewCount - a.reviewCount)
      .slice(0, 10);

    return {
      totalReviews,
      averageRating,
      ratingDistribution,
      categoryAverages,
      verifiedReviewsCount,
      verifiedPercentage,
      recentTrend,
      monthlyStats,
      topReviewers
    };
  }

  // Admin operations
  async reportReview(reviewId: string, reason: string): Promise<boolean> {
    const review = this.reviews.get(reviewId);
    if (!review) return false;

    review.isReported = true;
    review.reportReasons.push(reason);
    review.updatedAt = new Date().toISOString();

    this.reviews.set(reviewId, review);
    return true;
  }

  async addAdminResponse(reviewId: string, adminId: string, adminName: string, message: string): Promise<boolean> {
    const review = this.reviews.get(reviewId);
    if (!review) return false;

    review.adminResponse = {
      adminId,
      adminName,
      message,
      createdAt: new Date().toISOString()
    };
    review.updatedAt = new Date().toISOString();

    this.reviews.set(reviewId, review);
    return true;
  }
}

// Export singleton instance
export const reviewDb = new ReviewDatabase();