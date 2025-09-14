/**
 * Natural Language Processing Module
 * Handles query understanding, intent classification, and entity extraction
 */

import { Car } from './car-db';
import { NLPResult, NLPEntity } from './ai-engine';

export class NLPProcessor {
  
  // Natural Language Processing
  async processQuery(query: string): Promise<NLPResult> {
    const normalizedQuery = query.toLowerCase().trim();
    
    // Intent classification
    const intent = this.classifyIntent(normalizedQuery);
    
    // Entity extraction
    const entities = this.extractEntities(normalizedQuery);
    
    // Generate response
    const response = this.generateResponse(intent, entities, normalizedQuery);
    
    // Calculate confidence
    const confidence = this.calculateConfidence(intent, entities);
    
    // Generate suggested actions
    const suggestedActions = this.generateSuggestedActions(intent, entities);
    
    // Extract filters for search
    const extractedFilters = this.extractSearchFilters(entities);

    return {
      intent,
      entities,
      response,
      confidence,
      suggestedActions,
      extractedFilters
    };
  }

  private classifyIntent(query: string): NLPResult['intent'] {
    // Simple keyword-based intent classification
    if (query.includes('book') || query.includes('reserve') || query.includes('rent')) {
      return 'book_car';
    }
    if (query.includes('price') || query.includes('cost') || query.includes('expensive') || query.includes('cheap')) {
      return 'pricing';
    }
    if (query.includes('available') || query.includes('availability')) {
      return 'availability';
    }
    if (query.includes('recommend') || query.includes('suggest') || query.includes('best')) {
      return 'recommendations';
    }
    if (query.includes('help') || query.includes('support') || query.includes('problem')) {
      return 'support';
    }
    if (query.includes('info') || query.includes('details') || query.includes('about')) {
      return 'get_info';
    }
    
    return 'search_cars'; // Default intent
  }

  private extractEntities(query: string): NLPEntity[] {
    const entities: NLPEntity[] = [];
    
    // Car type extraction
    const carTypes = ['sedan', 'suv', 'hatchback', 'coupe', 'convertible', 'truck', 'electric', 'hybrid', 'luxury', 'sports', 'supercar', 'compact', 'van', 'pickup'];
    carTypes.forEach(type => {
      if (query.includes(type)) {
        entities.push({
          type: 'car_type',
          value: type,
          confidence: 0.9,
          normalized: type.charAt(0).toUpperCase() + type.slice(1)
        });
      }
    });

    // Brand extraction
    const brands = ['bmw', 'mercedes', 'tesla', 'audi', 'lexus', 'toyota', 'honda', 'ford', 'chevrolet', 'porsche', 'range rover'];
    brands.forEach(brand => {
      if (query.includes(brand)) {
        entities.push({
          type: 'brand',
          value: brand,
          confidence: 0.95,
          normalized: brand.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        });
      }
    });

    // Price extraction
    const priceMatch = query.match(/\$?(\d+)\s*(dollars?|usd)?/i);
    if (priceMatch) {
      entities.push({
        type: 'price',
        value: priceMatch[1],
        confidence: 0.8,
        normalized: priceMatch[1]
      });
    }

    // Feature extraction
    const features = [
      'gps', 'bluetooth', 'sunroof', 'leather', 'automatic', 'manual', 
      'air conditioning', 'wifi', 'heated seats', 'backup camera', 
      'navigation', 'premium sound', 'wireless charging'
    ];
    features.forEach(feature => {
      if (query.includes(feature.replace(' ', ''))) {
        entities.push({
          type: 'feature',
          value: feature,
          confidence: 0.7
        });
      }
    });

    // Fuel type extraction
    const fuelTypes = ['petrol', 'diesel', 'electric', 'hybrid', 'gasoline', 'gas'];
    fuelTypes.forEach(fuel => {
      if (query.includes(fuel)) {
        let normalized = fuel;
        if (fuel === 'gasoline' || fuel === 'gas') normalized = 'petrol';
        entities.push({
          type: 'fuel_type',
          value: fuel,
          confidence: 0.8,
          normalized: normalized.charAt(0).toUpperCase() + normalized.slice(1)
        });
      }
    });

    // Transmission extraction
    if (query.includes('automatic')) {
      entities.push({
        type: 'transmission',
        value: 'automatic',
        confidence: 0.9,
        normalized: 'Automatic'
      });
    }
    if (query.includes('manual')) {
      entities.push({
        type: 'transmission',
        value: 'manual',
        confidence: 0.9,
        normalized: 'Manual'
      });
    }

    // Duration extraction
    const durationPatterns = [
      { pattern: /(\d+)\s*days?/i, type: 'duration' },
      { pattern: /(\d+)\s*weeks?/i, type: 'duration' },
      { pattern: /(\d+)\s*months?/i, type: 'duration' },
      { pattern: /(weekend|short.?term|long.?term)/i, type: 'duration' }
    ];

    durationPatterns.forEach(({ pattern, type }) => {
      const match = query.match(pattern);
      if (match) {
        entities.push({
          type: 'duration',
          value: match[1] || match[0],
          confidence: 0.8,
          normalized: match[0]
        });
      }
    });

    return entities;
  }

  private generateResponse(intent: NLPResult['intent'], entities: NLPEntity[], query: string): string {
    switch (intent) {
      case 'search_cars':
        const carType = entities.find(e => e.type === 'car_type');
        const brand = entities.find(e => e.type === 'brand');
        if (carType && brand) {
          return `I found ${brand.normalized} ${carType.normalized} vehicles for you. Let me show you the available options.`;
        } else if (carType) {
          return `Here are the available ${carType.normalized} vehicles that match your search.`;
        } else if (brand) {
          return `I found several ${brand.normalized} vehicles available for rent.`;
        }
        return 'I found several vehicles that match your search criteria.';

      case 'book_car':
        return 'I can help you book a car! Please select a vehicle and provide your rental dates to proceed with the booking.';

      case 'pricing':
        const price = entities.find(e => e.type === 'price');
        if (price) {
          return `I can show you vehicles around $${price.value} per day. Let me find the best options within your budget.`;
        }
        return 'I can provide pricing information for our vehicles. Prices vary based on car type, duration, and season.';

      case 'availability':
        return 'I can check availability for any vehicle. Please specify your preferred dates and location.';

      case 'recommendations':
        return 'Based on your preferences and rental history, I can recommend the perfect vehicle for your needs.';

      case 'get_info':
        return 'I can provide detailed information about any vehicle in our fleet, including specifications, features, and availability.';

      case 'support':
        return 'I\'m here to help! You can ask me about vehicles, bookings, pricing, or any other questions about our car rental service.';

      default:
        return 'I can help you find and book the perfect rental car. What would you like to know?';
    }
  }

  private calculateConfidence(intent: NLPResult['intent'], entities: NLPEntity[]): number {
    let confidence = 0.6; // Base confidence
    
    // Increase confidence based on entities found
    confidence += entities.length * 0.05;
    
    // Increase confidence for specific intents with relevant entities
    if (intent === 'search_cars' && entities.some(e => e.type === 'car_type' || e.type === 'brand')) {
      confidence += 0.2;
    }
    if (intent === 'pricing' && entities.some(e => e.type === 'price')) {
      confidence += 0.2;
    }
    
    return Math.min(confidence, 0.95);
  }

  private generateSuggestedActions(intent: NLPResult['intent'], entities: NLPEntity[]): string[] {
    const actions: string[] = [];
    
    switch (intent) {
      case 'search_cars':
        actions.push('View search results');
        actions.push('Apply additional filters');
        if (entities.length > 0) {
          actions.push('Refine search criteria');
        }
        break;
        
      case 'book_car':
        actions.push('Select rental dates');
        actions.push('Choose pickup location');
        actions.push('View available vehicles');
        break;
        
      case 'pricing':
        actions.push('Compare prices');
        actions.push('View detailed pricing');
        actions.push('Check for discounts');
        break;
        
      case 'recommendations':
        actions.push('View personalized recommendations');
        actions.push('Set preferences');
        actions.push('Compare recommended vehicles');
        break;
        
      default:
        actions.push('Search available cars');
        actions.push('Get recommendations');
        actions.push('Contact support');
    }
    
    return actions;
  }

  private extractSearchFilters(entities: NLPEntity[]): any {
    const filters: any = {};
    
    entities.forEach(entity => {
      switch (entity.type) {
        case 'car_type':
          filters.type = entity.normalized;
          break;
        case 'brand':
          filters.brand = entity.normalized;
          break;
        case 'price':
          filters.maxPrice = parseInt(entity.value);
          break;
        case 'fuel_type':
          filters.fuelType = entity.normalized;
          break;
        case 'transmission':
          filters.transmission = entity.normalized;
          break;
        case 'feature':
          if (!filters.features) filters.features = [];
          filters.features.push(entity.value);
          break;
      }
    });
    
    return Object.keys(filters).length > 0 ? filters : undefined;
  }

  // Smart search enhancement
  async enhanceSearch(query: string, filters: any, cars: Car[]): Promise<{
    enhancedFilters: any;
    suggestions: string[];
    aiRecommendations: Car[];
  }> {
    // Process the natural language query
    const nlpResult = await this.processQuery(query);
    
    // Merge extracted filters with existing filters
    const enhancedFilters = {
      ...filters,
      ...nlpResult.extractedFilters
    };

    // Generate search suggestions
    const suggestions = this.generateSearchSuggestions(nlpResult, filters);
    
    // Apply AI-enhanced scoring to cars
    const scoredCars = cars.map(car => ({
      car,
      aiScore: this.calculateSearchRelevanceScore(car, nlpResult, enhancedFilters)
    }));

    // Sort by AI score and return top recommendations
    scoredCars.sort((a, b) => b.aiScore - a.aiScore);
    const aiRecommendations = scoredCars.slice(0, 3).map(item => item.car);

    return {
      enhancedFilters,
      suggestions,
      aiRecommendations
    };
  }

  private generateSearchSuggestions(nlpResult: NLPResult, currentFilters: any): string[] {
    const suggestions: string[] = [];
    
    // Add suggestions based on intent
    switch (nlpResult.intent) {
      case 'search_cars':
        suggestions.push('Try searching by specific brand or model');
        suggestions.push('Filter by price range');
        suggestions.push('Add fuel type preference');
        break;
      case 'pricing':
        suggestions.push('Compare prices across different car types');
        suggestions.push('Check for weekly or monthly discounts');
        break;
      case 'recommendations':
        suggestions.push('Set your budget preferences');
        suggestions.push('Specify your travel purpose');
        break;
    }

    // Add entity-based suggestions
    const hasCarType = nlpResult.entities.some(e => e.type === 'car_type');
    const hasBrand = nlpResult.entities.some(e => e.type === 'brand');
    const hasPrice = nlpResult.entities.some(e => e.type === 'price');

    if (!hasCarType) {
      suggestions.push('Try specifying a car type (SUV, Sedan, Electric, etc.)');
    }
    if (!hasBrand) {
      suggestions.push('Search by specific brand (BMW, Tesla, Mercedes, etc.)');
    }
    if (!hasPrice) {
      suggestions.push('Set a budget range for better recommendations');
    }

    return suggestions.slice(0, 5); // Limit to top 5 suggestions
  }

  private calculateSearchRelevanceScore(car: Car, nlpResult: NLPResult, filters: any): number {
    let score = 0;

    // Base relevance score
    score += 50;

    // Entity matching bonus
    nlpResult.entities.forEach(entity => {
      switch (entity.type) {
        case 'car_type':
          if (car.type.toLowerCase() === entity.value.toLowerCase()) {
            score += 30 * entity.confidence;
          }
          break;
        case 'brand':
          if (car.brand.toLowerCase().includes(entity.value.toLowerCase())) {
            score += 25 * entity.confidence;
          }
          break;
        case 'fuel_type':
          if (car.fuelType.toLowerCase() === entity.value.toLowerCase()) {
            score += 20 * entity.confidence;
          }
          break;
        case 'feature':
          if (car.features.some(f => f.toLowerCase().includes(entity.value.toLowerCase()))) {
            score += 15 * entity.confidence;
          }
          break;
        case 'transmission':
          if (car.transmission.toLowerCase() === entity.value.toLowerCase()) {
            score += 10 * entity.confidence;
          }
          break;
      }
    });

    // Intent-based scoring
    switch (nlpResult.intent) {
      case 'pricing':
        // Boost score for cars within reasonable price range
        if (car.dailyRate < 600) score += 10;
        break;
      case 'recommendations':
        // Boost score for highly rated cars
        score += car.averageRating * 5;
        break;
      case 'availability':
        // Boost score for available cars
        if (car.isAvailable) score += 20;
        break;
    }

    return Math.max(0, Math.min(100, score));
  }
}

// Export singleton instance
export const nlpProcessor = new NLPProcessor();