import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Route, RouteType, RouteStatus } from './entities/route.entity';
import { TrafficData, TrafficLevel } from './entities/traffic-data.entity';
import { LocationPoint, PointType } from './entities/location-point.entity';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';

@Injectable()
export class SmartGPSService {
  private readonly logger = new Logger(SmartGPSService.name);

  constructor(
    @InjectRepository(Route)
    private routeRepository: Repository<Route>,
    @InjectRepository(TrafficData)
    private trafficDataRepository: Repository<TrafficData>,
    @InjectRepository(LocationPoint)
    private locationPointRepository: Repository<LocationPoint>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  // Route Planning
  async planRoute(
    userId: string,
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number,
    routeType: RouteType = RouteType.FASTEST,
    waypoints?: any[],
  ): Promise<Route> {
    try {
      // Get addresses from coordinates (simplified)
      const startAddress = await this.getAddressFromCoordinates(startLat, startLng);
      const endAddress = await this.getAddressFromCoordinates(endLat, endLng);

      // Calculate route based on type
      const routeData = await this.calculateRoute(startLat, startLng, endLat, endLng, routeType, waypoints);

      // Get traffic information
      const trafficInfo = await this.getTrafficInfo(startLat, startLng, endLat, endLng);

      // Get weather information
      const weatherInfo = await this.getWeatherInfo(startLat, startLng);

      // Create route
      const route = this.routeRepository.create({
        userId,
        startLatitude: startLat,
        startLongitude: startLng,
        startAddress,
        endLatitude: endLat,
        endLongitude: endLng,
        endAddress,
        routeType,
        waypoints: waypoints || [],
        routeData,
        distance: routeData.distance,
        duration: routeData.duration,
        fuelConsumption: routeData.fuelConsumption,
        carbonFootprint: routeData.carbonFootprint,
        trafficInfo,
        weatherInfo,
        startTime: new Date(),
      });

      return await this.routeRepository.save(route);
    } catch (error) {
      this.logger.error('Failed to plan route', error);
      throw error;
    }
  }

  async getRouteById(routeId: string): Promise<Route> {
    return await this.routeRepository.findOne({ where: { id: routeId } });
  }

  async getUserRoutes(userId: string, limit: number = 10): Promise<Route[]> {
    return await this.routeRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async updateRouteStatus(routeId: string, status: RouteStatus): Promise<Route> {
    await this.routeRepository.update(routeId, { status });
    return await this.getRouteById(routeId);
  }

  // Traffic Analysis
  async getTrafficInfo(startLat: number, startLng: number, endLat?: number, endLng?: number): Promise<any> {
    try {
      // Get traffic data for the area
      const trafficData = await this.trafficDataRepository.find({
        where: {
          latitude: startLat,
          longitude: startLng,
        },
        order: { timestamp: 'DESC' },
        take: 10,
      });

      if (trafficData.length === 0) {
        return {
          level: TrafficLevel.LOW,
          speed: 60,
          congestion: 10,
          incidents: [],
        };
      }

      // Calculate average traffic conditions
      const avgSpeed = trafficData.reduce((sum, data) => sum + data.speed, 0) / trafficData.length;
      const avgCongestion = trafficData.reduce((sum, data) => sum + data.congestion, 0) / trafficData.length;
      const incidents = trafficData.filter(data => data.incident).map(data => data.incident);

      let level = TrafficLevel.LOW;
      if (avgCongestion > 80) level = TrafficLevel.SEVERE;
      else if (avgCongestion > 60) level = TrafficLevel.HIGH;
      else if (avgCongestion > 30) level = TrafficLevel.MEDIUM;

      return {
        level,
        speed: avgSpeed,
        congestion: avgCongestion,
        incidents,
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to get traffic info', error);
      return {
        level: TrafficLevel.LOW,
        speed: 60,
        congestion: 10,
        incidents: [],
      };
    }
  }

  async updateTrafficData(trafficData: Partial<TrafficData>): Promise<TrafficData> {
    const data = this.trafficDataRepository.create(trafficData);
    return await this.trafficDataRepository.save(data);
  }

  // Location Services
  async addLocationPoint(pointData: Partial<LocationPoint>): Promise<LocationPoint> {
    const point = this.locationPointRepository.create(pointData);
    return await this.locationPointRepository.save(point);
  }

  async getNearbyPoints(
    latitude: number,
    longitude: number,
    radius: number = 5,
    type?: PointType,
  ): Promise<LocationPoint[]> {
    try {
      const query = this.locationPointRepository.createQueryBuilder('point')
        .where('point.isActive = :isActive', { isActive: true });

      if (type) {
        query.andWhere('point.type = :type', { type });
      }

      const points = await query.getMany();

      // Filter by distance (simplified - in real implementation use geospatial queries)
      return points.filter(point => {
        const distance = this.calculateDistance(latitude, longitude, point.latitude, point.longitude);
        return distance <= radius;
      });
    } catch (error) {
      this.logger.error('Failed to get nearby points', error);
      return [];
    }
  }

  async getCarLocations(userId: string): Promise<LocationPoint[]> {
    return await this.locationPointRepository.find({
      where: { userId, type: PointType.CAR_LOCATION, isActive: true },
    });
  }

  // Smart Route Optimization
  async optimizeRoute(
    userId: string,
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number,
    preferences: any,
  ): Promise<Route[]> {
    try {
      const routes = [];

      // Generate different route types based on preferences
      if (preferences.fastest) {
        routes.push(await this.planRoute(userId, startLat, startLng, endLat, endLng, RouteType.FASTEST));
      }

      if (preferences.shortest) {
        routes.push(await this.planRoute(userId, startLat, startLng, endLat, endLng, RouteType.SHORTEST));
      }

      if (preferences.eco) {
        routes.push(await this.planRoute(userId, startLat, startLng, endLat, endLng, RouteType.ECO));
      }

      if (preferences.scenic) {
        routes.push(await this.planRoute(userId, startLat, startLng, endLat, endLng, RouteType.SCENIC));
      }

      return routes;
    } catch (error) {
      this.logger.error('Failed to optimize route', error);
      return [];
    }
  }

  // Real-time Navigation
  async startNavigation(routeId: string): Promise<Route> {
    const route = await this.getRouteById(routeId);
    if (route) {
      await this.updateRouteStatus(routeId, RouteStatus.ACTIVE);
      return await this.getRouteById(routeId);
    }
    throw new Error('Route not found');
  }

  async updateNavigationProgress(routeId: string, currentLat: number, currentLng: number): Promise<any> {
    try {
      const route = await this.getRouteById(routeId);
      if (!route) {
        throw new Error('Route not found');
      }

      // Calculate progress
      const totalDistance = route.distance;
      const remainingDistance = this.calculateDistance(currentLat, currentLng, route.endLatitude, route.endLongitude);
      const progress = ((totalDistance - remainingDistance) / totalDistance) * 100;

      // Get updated traffic info
      const trafficInfo = await this.getTrafficInfo(currentLat, currentLng, route.endLatitude, route.endLongitude);

      // Get nearby points of interest
      const nearbyPoints = await this.getNearbyPoints(currentLat, currentLng, 2);

      return {
        routeId,
        progress: Math.max(0, Math.min(100, progress)),
        remainingDistance,
        estimatedTime: this.calculateETA(remainingDistance, trafficInfo.speed),
        trafficInfo,
        nearbyPoints,
        currentLocation: { latitude: currentLat, longitude: currentLng },
      };
    } catch (error) {
      this.logger.error('Failed to update navigation progress', error);
      throw error;
    }
  }

  // Helper methods
  private async getAddressFromCoordinates(lat: number, lng: number): Promise<string> {
    // Simplified address lookup (in real implementation, use Google Geocoding API)
    return `Location at ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }

  private async calculateRoute(
    startLat: number,
    startLng: number,
    endLat: number,
    endLng: number,
    routeType: RouteType,
    waypoints?: any[],
  ): Promise<any> {
    // Simplified route calculation (in real implementation, use Google Directions API)
    const distance = this.calculateDistance(startLat, startLng, endLat, endLng);
    let duration = distance * 2; // Assume 30 km/h average speed
    let fuelConsumption = distance * 0.08; // Assume 8L/100km
    let carbonFootprint = distance * 0.2; // Assume 0.2 kg CO2/km

    // Adjust based on route type
    switch (routeType) {
      case RouteType.SHORTEST:
        duration = distance * 1.8;
        break;
      case RouteType.ECO:
        duration = distance * 2.5;
        fuelConsumption = distance * 0.06;
        carbonFootprint = distance * 0.15;
        break;
      case RouteType.SCENIC:
        duration = distance * 3;
        break;
    }

    return {
      distance,
      duration,
      fuelConsumption,
      carbonFootprint,
      waypoints: waypoints || [],
      steps: [
        { instruction: 'Start from origin', distance: 0, duration: 0 },
        { instruction: 'Navigate to destination', distance, duration },
      ],
    };
  }

  private async getWeatherInfo(lat: number, lng: number): Promise<any> {
    // Simplified weather info (in real implementation, use weather API)
    return {
      temperature: 25,
      condition: 'sunny',
      humidity: 60,
      windSpeed: 10,
    };
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private calculateETA(distance: number, speed: number): number {
    return (distance / speed) * 60; // Return minutes
  }

  async getRouteDetails(routeId: string): Promise<Route> {
    const route = await this.getRouteById(routeId);
    if (!route) {
      throw new Error('Route not found');
    }
    return route;
  }

  async getGPSAnalytics(): Promise<any> {
    try {
      const totalRoutes = await this.routeRepository.count();
      const activeRoutes = await this.routeRepository.count({
        where: { status: RouteStatus.ACTIVE },
      });
      
      const totalDistance = await this.routeRepository
        .createQueryBuilder('route')
        .select('SUM(route.distance)', 'total')
        .getRawOne();
      
      return {
        totalRoutes,
        activeRoutes,
        totalDistance: totalDistance?.total || 0,
        averageRouteDistance: totalRoutes > 0 ? (totalDistance?.total || 0) / totalRoutes : 0,
        popularDestinations: await this.getPopularDestinations(),
        trafficPatterns: await this.getTrafficPatterns(),
      };
    } catch (error) {
      this.logger.error('Failed to get GPS analytics', error);
      return { error: 'Failed to get analytics' };
    }
  }

  private async getPopularDestinations(): Promise<any[]> {
    // Mock popular destinations
    return [
      { location: 'Riyadh Center', frequency: 150 },
      { location: 'Jeddah Corniche', frequency: 120 },
      { location: 'Dammam Beach', frequency: 90 },
    ];
  }

  private async getTrafficPatterns(): Promise<any> {
    // Mock traffic patterns
    return {
      peakHours: { morning: '07:00-09:00', evening: '17:00-19:00' },
      congestionAreas: ['King Fahd Road', 'Olaya Street', 'Tahlia Street'],
      averageSpeed: 35, // km/h
    };
  }
}
