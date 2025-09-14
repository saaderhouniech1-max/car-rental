/**
 * Favorites Database Model and Management System
 * Provides comprehensive favorites and wishlist functionality
 */

export interface Favorite {
  id: string;
  userId: string;
  carId: string;
  collectionId?: string; // Optional: group favorites into collections
  addedAt: string;
  notes?: string;
  tags?: string[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  isNotifyOnAvailability: boolean;
  isNotifyOnPriceDrop: boolean;
  targetPrice?: number; // Price alert threshold
  targetDate?: string; // Desired rental date for notifications
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteCollection {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  favoriteIds: string[];
  tags?: string[];
  color?: string; // UI customization
  icon?: string; // UI customization
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteStats {
  totalFavorites: number;
  totalCollections: number;
  mostFavoritedCarTypes: { type: string; count: number }[];
  averagePriceRange: { min: number; max: number };
  popularTags: { tag: string; count: number }[];
  priceAlerts: number;
  availabilityAlerts: number;
  recentActivity: {
    added: number;
    removed: number;
    collections: number;
  };
  topCollections: {
    id: string;
    name: string;
    favoriteCount: number;
    isPublic: boolean;
  }[];
}

export interface FavoriteRecommendation {
  car: any; // Car object
  reason: string;
  similarity: number;
  matchingTags: string[];
  priceComparison: {
    favoriteAverage: number;
    thisCar: number;
    difference: number;
    isGoodDeal: boolean;
  };
}

// In-memory database for demo purposes
class FavoritesDatabase {
  private favorites: Map<string, Favorite> = new Map();
  private collections: Map<string, FavoriteCollection> = new Map();
  private initialized = false;

  constructor() {
    // Initialize without async operations
  }

  private async ensureInitialized() {
    if (this.initialized) return;
    
    await this.initializeDefaultData();
    this.initialized = true;
  }

  private async initializeDefaultData() {
    // Initialize sample favorites
    const sampleFavorites: Favorite[] = [
      {
        id: 'fav-1',
        userId: 'user-1',
        carId: 'car-1',
        collectionId: 'collection-1',
        addedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
        notes: 'Perfect for weekend trips',
        tags: ['luxury', 'weekend', 'family'],
        priority: 'HIGH',
        isNotifyOnAvailability: true,
        isNotifyOnPriceDrop: true,
        targetPrice: 300,
        targetDate: '2024-12-31',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'fav-2',
        userId: 'user-1',
        carId: 'car-3',
        collectionId: 'collection-1',
        addedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
        notes: 'Eco-friendly option for city driving',
        tags: ['electric', 'eco', 'city'],
        priority: 'MEDIUM',
        isNotifyOnAvailability: false,
        isNotifyOnPriceDrop: true,
        targetPrice: 250,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'fav-3',
        userId: 'user-1',
        carId: 'car-5',
        addedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        notes: 'Dream car for special occasions',
        tags: ['luxury', 'sports', 'special'],
        priority: 'HIGH',
        isNotifyOnAvailability: true,
        isNotifyOnPriceDrop: false,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'fav-4',
        userId: 'admin-1',
        carId: 'car-2',
        addedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        notes: 'Great SUV for business trips',
        tags: ['business', 'suv', 'comfort'],
        priority: 'MEDIUM',
        isNotifyOnAvailability: false,
        isNotifyOnPriceDrop: true,
        targetPrice: 400,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    sampleFavorites.forEach(favorite => {
      this.favorites.set(favorite.id, favorite);
    });

    // Initialize sample collections
    const sampleCollections: FavoriteCollection[] = [
      {
        id: 'collection-1',
        userId: 'user-1',
        name: 'Dream Cars',
        description: 'Cars I would love to drive someday',
        isPublic: false,
        favoriteIds: ['fav-1', 'fav-2'],
        tags: ['luxury', 'premium'],
        color: '#FF6B6B',
        icon: '🚗',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'collection-2',
        userId: 'user-1',
        name: 'Eco-Friendly',
        description: 'Environmentally conscious vehicle choices',
        isPublic: true,
        favoriteIds: ['fav-2'],
        tags: ['electric', 'hybrid', 'eco'],
        color: '#4ECDC4',
        icon: '🌱',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    sampleCollections.forEach(collection => {
      this.collections.set(collection.id, collection);
    });
  }

  // Favorites CRUD operations
  async addToFavorites(favoriteData: Omit<Favorite, 'id' | 'createdAt' | 'updatedAt'>): Promise<Favorite> {
    await this.ensureInitialized();
    
    // Check if already favorited
    const existingFavorite = Array.from(this.favorites.values())
      .find(f => f.userId === favoriteData.userId && f.carId === favoriteData.carId);
    
    if (existingFavorite) {
      throw new Error('Car is already in favorites');
    }

    const id = `fav-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const favorite: Favorite = {
      ...favoriteData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.favorites.set(id, favorite);
    
    // Add to collection if specified
    if (favorite.collectionId) {
      const collection = this.collections.get(favorite.collectionId);
      if (collection && collection.userId === favorite.userId) {
        collection.favoriteIds.push(id);
        collection.updatedAt = new Date().toISOString();
        this.collections.set(favorite.collectionId, collection);
      }
    }
    
    return favorite;
  }

  async getUserFavorites(userId: string, filters?: {
    collectionId?: string;
    tags?: string[];
    priority?: string;
    hasNotifications?: boolean;
    search?: string;
    sortBy?: 'addedAt' | 'priority' | 'targetPrice';
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<Favorite[]> {
    await this.ensureInitialized();
    let favorites = Array.from(this.favorites.values())
      .filter(f => f.userId === userId);

    if (filters) {
      if (filters.collectionId) {
        favorites = favorites.filter(f => f.collectionId === filters.collectionId);
      }
      if (filters.tags && filters.tags.length > 0) {
        favorites = favorites.filter(f => 
          f.tags && f.tags.some(tag => filters.tags!.includes(tag))
        );
      }
      if (filters.priority) {
        favorites = favorites.filter(f => f.priority === filters.priority);
      }
      if (filters.hasNotifications !== undefined) {
        favorites = favorites.filter(f => 
          f.isNotifyOnAvailability || f.isNotifyOnPriceDrop === filters.hasNotifications
        );
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        favorites = favorites.filter(f => 
          f.notes?.toLowerCase().includes(searchLower) ||
          f.tags?.some(tag => tag.toLowerCase().includes(searchLower))
        );
      }

      // Apply sorting
      const sortBy = filters.sortBy || 'addedAt';
      const sortOrder = filters.sortOrder || 'desc';
      
      favorites.sort((a, b) => {
        let aValue: any, bValue: any;
        
        switch (sortBy) {
          case 'addedAt':
            aValue = new Date(a.addedAt).getTime();
            bValue = new Date(b.addedAt).getTime();
            break;
          case 'priority':
            const priorityOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 };
            aValue = priorityOrder[a.priority];
            bValue = priorityOrder[b.priority];
            break;
          case 'targetPrice':
            aValue = a.targetPrice || 0;
            bValue = b.targetPrice || 0;
            break;
          default:
            aValue = a.addedAt;
            bValue = b.addedAt;
        }
        
        if (sortOrder === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });

      // Apply pagination
      if (filters.offset || filters.limit) {
        const offset = filters.offset || 0;
        const limit = filters.limit || favorites.length;
        favorites = favorites.slice(offset, offset + limit);
      }
    }

    return favorites;
  }

  async getFavoriteById(id: string): Promise<Favorite | null> {
    await this.ensureInitialized();
    return this.favorites.get(id) || null;
  }

  async updateFavorite(id: string, updates: Partial<Favorite>): Promise<Favorite | null> {
    await this.ensureInitialized();
    const favorite = this.favorites.get(id);
    if (!favorite) return null;

    const updatedFavorite = {
      ...favorite,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.favorites.set(id, updatedFavorite);
    return updatedFavorite;
  }

  async removeFromFavorites(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const favorite = this.favorites.get(id);
    if (!favorite) return false;

    // Remove from collection if present
    if (favorite.collectionId) {
      const collection = this.collections.get(favorite.collectionId);
      if (collection) {
        collection.favoriteIds = collection.favoriteIds.filter(fId => fId !== id);
        collection.updatedAt = new Date().toISOString();
        this.collections.set(favorite.collectionId, collection);
      }
    }

    return this.favorites.delete(id);
  }

  async isCarFavorited(userId: string, carId: string): Promise<boolean> {
    await this.ensureInitialized();
    return Array.from(this.favorites.values())
      .some(f => f.userId === userId && f.carId === carId);
  }

  // Collection management
  async createCollection(collectionData: Omit<FavoriteCollection, 'id' | 'favoriteIds' | 'createdAt' | 'updatedAt'>): Promise<FavoriteCollection> {
    await this.ensureInitialized();
    const id = `collection-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const collection: FavoriteCollection = {
      ...collectionData,
      id,
      favoriteIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.collections.set(id, collection);
    return collection;
  }

  async getUserCollections(userId: string, includePublic?: boolean): Promise<FavoriteCollection[]> {
    await this.ensureInitialized();
    let collections = Array.from(this.collections.values())
      .filter(c => c.userId === userId);

    if (includePublic) {
      const publicCollections = Array.from(this.collections.values())
        .filter(c => c.isPublic && c.userId !== userId);
      collections = collections.concat(publicCollections);
    }

    return collections.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getCollectionById(id: string): Promise<FavoriteCollection | null> {
    await this.ensureInitialized();
    return this.collections.get(id) || null;
  }

  async updateCollection(id: string, updates: Partial<FavoriteCollection>): Promise<FavoriteCollection | null> {
    await this.ensureInitialized();
    const collection = this.collections.get(id);
    if (!collection) return null;

    const updatedCollection = {
      ...collection,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.collections.set(id, updatedCollection);
    return updatedCollection;
  }

  async deleteCollection(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const collection = this.collections.get(id);
    if (!collection) return false;

    // Remove collection reference from favorites
    collection.favoriteIds.forEach(favId => {
      const favorite = this.favorites.get(favId);
      if (favorite && favorite.collectionId === id) {
        favorite.collectionId = undefined;
        favorite.updatedAt = new Date().toISOString();
        this.favorites.set(favId, favorite);
      }
    });

    return this.collections.delete(id);
  }

  async addToCollection(collectionId: string, favoriteId: string): Promise<boolean> {
    await this.ensureInitialized();
    const collection = this.collections.get(collectionId);
    const favorite = this.favorites.get(favoriteId);
    
    if (!collection || !favorite) return false;
    if (collection.userId !== favorite.userId) return false;
    if (collection.favoriteIds.includes(favoriteId)) return true; // Already in collection

    collection.favoriteIds.push(favoriteId);
    collection.updatedAt = new Date().toISOString();
    this.collections.set(collectionId, collection);

    favorite.collectionId = collectionId;
    favorite.updatedAt = new Date().toISOString();
    this.favorites.set(favoriteId, favorite);

    return true;
  }

  async removeFromCollection(collectionId: string, favoriteId: string): Promise<boolean> {
    await this.ensureInitialized();
    const collection = this.collections.get(collectionId);
    const favorite = this.favorites.get(favoriteId);
    
    if (!collection || !favorite) return false;

    collection.favoriteIds = collection.favoriteIds.filter(id => id !== favoriteId);
    collection.updatedAt = new Date().toISOString();
    this.collections.set(collectionId, collection);

    favorite.collectionId = undefined;
    favorite.updatedAt = new Date().toISOString();
    this.favorites.set(favoriteId, favorite);

    return true;
  }

  // Analytics and stats
  async getFavoritesStats(userId: string): Promise<FavoriteStats> {
    await this.ensureInitialized();
    const userFavorites = Array.from(this.favorites.values())
      .filter(f => f.userId === userId);
    const userCollections = Array.from(this.collections.values())
      .filter(c => c.userId === userId);

    // Calculate stats (simplified - in real implementation, would aggregate from car data)
    const totalFavorites = userFavorites.length;
    const totalCollections = userCollections.length;

    // Mock car type stats
    const carTypeStats = [
      { type: 'SUV', count: Math.floor(totalFavorites * 0.4) },
      { type: 'Sedan', count: Math.floor(totalFavorites * 0.3) },
      { type: 'Electric', count: Math.floor(totalFavorites * 0.2) },
      { type: 'Luxury', count: Math.floor(totalFavorites * 0.1) }
    ];

    // Tag analytics
    const allTags = userFavorites.flatMap(f => f.tags || []);
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const popularTags = Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Notification counts
    const priceAlerts = userFavorites.filter(f => f.isNotifyOnPriceDrop).length;
    const availabilityAlerts = userFavorites.filter(f => f.isNotifyOnAvailability).length;

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentFavorites = userFavorites.filter(f => new Date(f.createdAt) > thirtyDaysAgo);
    const recentCollections = userCollections.filter(c => new Date(c.createdAt) > thirtyDaysAgo);

    // Top collections
    const topCollections = userCollections
      .map(c => ({
        id: c.id,
        name: c.name,
        favoriteCount: c.favoriteIds.length,
        isPublic: c.isPublic
      }))
      .sort((a, b) => b.favoriteCount - a.favoriteCount)
      .slice(0, 5);

    return {
      totalFavorites,
      totalCollections,
      mostFavoritedCarTypes: carTypeStats,
      averagePriceRange: {
        min: Math.min(...userFavorites.map(f => f.targetPrice || 0).filter(p => p > 0)),
        max: Math.max(...userFavorites.map(f => f.targetPrice || 0))
      },
      popularTags,
      priceAlerts,
      availabilityAlerts,
      recentActivity: {
        added: recentFavorites.length,
        removed: 0, // Would need to track deletions
        collections: recentCollections.length
      },
      topCollections
    };
  }

  async getFavoriteRecommendations(userId: string, limit: number = 10): Promise<FavoriteRecommendation[]> {
    await this.ensureInitialized();
    const userFavorites = Array.from(this.favorites.values())
      .filter(f => f.userId === userId);

    if (userFavorites.length === 0) {
      return [];
    }

    // Analyze user preferences
    const allTags = userFavorites.flatMap(f => f.tags || []);
    const popularTags = [...new Set(allTags)];
    const averageTargetPrice = userFavorites
      .filter(f => f.targetPrice)
      .reduce((sum, f) => sum + (f.targetPrice || 0), 0) / userFavorites.filter(f => f.targetPrice).length || 300;

    // Mock recommendations (in real implementation, would query car database)
    const mockRecommendations: FavoriteRecommendation[] = [
      {
        car: {
          id: 'rec-car-1',
          brand: 'BMW',
          model: 'X3',
          type: 'SUV',
          dailyRate: 280,
          features: ['luxury', 'comfort', 'family']
        },
        reason: 'Similar to your favorite luxury SUVs',
        similarity: 0.85,
        matchingTags: ['luxury', 'family'],
        priceComparison: {
          favoriteAverage: averageTargetPrice,
          thisCar: 280,
          difference: averageTargetPrice - 280,
          isGoodDeal: 280 < averageTargetPrice
        }
      },
      {
        car: {
          id: 'rec-car-2',
          brand: 'Tesla',
          model: 'Model Y',
          type: 'Electric',
          dailyRate: 320,
          features: ['electric', 'tech', 'eco']
        },
        reason: 'Matches your interest in eco-friendly vehicles',
        similarity: 0.78,
        matchingTags: ['electric', 'eco'],
        priceComparison: {
          favoriteAverage: averageTargetPrice,
          thisCar: 320,
          difference: averageTargetPrice - 320,
          isGoodDeal: 320 < averageTargetPrice
        }
      }
    ];

    return mockRecommendations.slice(0, limit);
  }

  // Notification management
  async getPriceAlerts(userId: string): Promise<Favorite[]> {
    await this.ensureInitialized();
    return Array.from(this.favorites.values())
      .filter(f => f.userId === userId && f.isNotifyOnPriceDrop && f.targetPrice);
  }

  async getAvailabilityAlerts(userId: string): Promise<Favorite[]> {
    await this.ensureInitialized();
    return Array.from(this.favorites.values())
      .filter(f => f.userId === userId && f.isNotifyOnAvailability);
  }
}

// Export singleton instance
export const favoritesDb = new FavoritesDatabase();