/**
 * Advanced Real-time GPS Tracking and Fleet Management System
 */

export interface VehicleLocation {
  id: string;
  carId: string;
  latitude: number;
  longitude: number;
  altitude?: number;
  speed: number; // km/h
  heading: number; // degrees
  accuracy: number; // meters
  timestamp: string;
  address?: string;
  isOnline: boolean;
  engineStatus: 'ON' | 'OFF' | 'IDLE';
  fuelLevel?: number; // percentage
  batteryLevel?: number; // percentage for electric vehicles
  mileage: number; // total kilometers
}

export interface Geofence {
  id: string;
  name: string;
  type: 'PICKUP_ZONE' | 'DROPOFF_ZONE' | 'RESTRICTED_AREA' | 'SERVICE_AREA' | 'PARKING_ZONE';
  coordinates: {
    latitude: number;
    longitude: number;
  }[];
  radius?: number; // for circular geofences
  isActive: boolean;
  notifications: {
    onEnter: boolean;
    onExit: boolean;
    onDwell: boolean;
    dwellTime?: number; // minutes
  };
  createdAt: string;
  updatedAt: string;
}

export interface GeofenceEvent {
  id: string;
  geofenceId: string;
  carId: string;
  eventType: 'ENTER' | 'EXIT' | 'DWELL';
  location: {
    latitude: number;
    longitude: number;
  };
  timestamp: string;
  duration?: number; // for dwell events
  notificationSent: boolean;
}

export interface Route {
  id: string;
  carId: string;
  bookingId?: string;
  startLocation: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  endLocation: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  waypoints: {
    latitude: number;
    longitude: number;
    order: number;
    estimatedArrival?: string;
    actualArrival?: string;
  }[];
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  estimatedDuration: number; // minutes
  actualDuration?: number; // minutes
  estimatedDistance: number; // kilometers
  actualDistance?: number; // kilometers
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FleetMetrics {
  totalVehicles: number;
  activeVehicles: number;
  availableVehicles: number;
  bookedVehicles: number;
  maintenanceVehicles: number;
  averageUtilization: number;
  totalDistanceTraveled: number;
  averageFuelEfficiency: number;
  totalFuelConsumed: number;
  co2EmissionsSaved: number; // for electric vehicles
  activeRoutes: number;
  completedTrips: number;
  averageTripDuration: number;
  hotspots: {
    name: string;
    latitude: number;
    longitude: number;
    activityCount: number;
  }[];
}

// In-memory GPS and fleet database
class GPSFleetDatabase {
  private vehicleLocations: Map<string, VehicleLocation> = new Map();
  private geofences: Map<string, Geofence> = new Map();
  private geofenceEvents: Map<string, GeofenceEvent> = new Map();
  private routes: Map<string, Route> = new Map();
  private initialized = false;

  constructor() {}

  private async ensureInitialized() {
    if (this.initialized) return;
    await this.initializeDefaultData();
    this.initialized = true;
  }

  private async initializeDefaultData() {
    // Sample vehicle locations
    const sampleLocations: VehicleLocation[] = [
      {
        id: 'loc-1',
        carId: 'car-1',
        latitude: 40.7128,
        longitude: -74.0060,
        speed: 0,
        heading: 0,
        accuracy: 5,
        timestamp: new Date().toISOString(),
        address: 'New York, NY',
        isOnline: true,
        engineStatus: 'OFF',
        fuelLevel: 85,
        mileage: 25420
      },
      {
        id: 'loc-2',
        carId: 'car-2',
        latitude: 40.7589,
        longitude: -73.9851,
        speed: 45,
        heading: 120,
        accuracy: 3,
        timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
        address: 'Central Park, NY',
        isOnline: true,
        engineStatus: 'ON',
        fuelLevel: 72,
        mileage: 18350
      },
      {
        id: 'loc-3',
        carId: 'car-3',
        latitude: 40.7505,
        longitude: -73.9934,
        speed: 0,
        heading: 0,
        accuracy: 4,
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        address: 'Times Square, NY',
        isOnline: true,
        engineStatus: 'IDLE',
        batteryLevel: 92,
        mileage: 12100
      }
    ];

    sampleLocations.forEach(location => {
      this.vehicleLocations.set(location.carId, location);
    });

    // Sample geofences
    const sampleGeofences: Geofence[] = [
      {
        id: 'geofence-1',
        name: 'Manhattan Service Area',
        type: 'SERVICE_AREA',
        coordinates: [
          { latitude: 40.7831, longitude: -73.9712 },
          { latitude: 40.7831, longitude: -74.0059 },
          { latitude: 40.7489, longitude: -74.0059 },
          { latitude: 40.7489, longitude: -73.9712 }
        ],
        isActive: true,
        notifications: {
          onEnter: true,
          onExit: true,
          onDwell: false
        },
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'geofence-2',
        name: 'JFK Airport Pickup Zone',
        type: 'PICKUP_ZONE',
        coordinates: [
          { latitude: 40.6413, longitude: -73.7781 }
        ],
        radius: 1000, // 1km radius
        isActive: true,
        notifications: {
          onEnter: true,
          onExit: false,
          onDwell: true,
          dwellTime: 10
        },
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    sampleGeofences.forEach(geofence => {
      this.geofences.set(geofence.id, geofence);
    });

    // Sample routes
    const sampleRoutes: Route[] = [
      {
        id: 'route-1',
        carId: 'car-2',
        bookingId: 'booking-1',
        startLocation: {
          latitude: 40.7589,
          longitude: -73.9851,
          address: 'Central Park, NY'
        },
        endLocation: {
          latitude: 40.6413,
          longitude: -73.7781,
          address: 'JFK Airport, NY'
        },
        waypoints: [
          {
            latitude: 40.7505,
            longitude: -73.9934,
            order: 1,
            estimatedArrival: new Date(Date.now() + 15 * 60 * 1000).toISOString()
          }
        ],
        status: 'IN_PROGRESS',
        estimatedDuration: 45,
        estimatedDistance: 32,
        startedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString()
      }
    ];

    sampleRoutes.forEach(route => {
      this.routes.set(route.id, route);
    });
  }

  // Vehicle location management
  async updateVehicleLocation(locationData: Omit<VehicleLocation, 'id'>): Promise<VehicleLocation> {
    await this.ensureInitialized();
    
    const location: VehicleLocation = {
      ...locationData,
      id: `loc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    this.vehicleLocations.set(locationData.carId, location);

    // Check geofence events
    await this.checkGeofenceEvents(location);

    return location;
  }

  async getVehicleLocation(carId: string): Promise<VehicleLocation | null> {
    await this.ensureInitialized();
    return this.vehicleLocations.get(carId) || null;
  }

  async getAllVehicleLocations(filters?: {
    isOnline?: boolean;
    engineStatus?: string[];
    withinRadius?: {
      latitude: number;
      longitude: number;
      radius: number; // meters
    };
  }): Promise<VehicleLocation[]> {
    await this.ensureInitialized();
    let locations = Array.from(this.vehicleLocations.values());

    if (filters?.isOnline !== undefined) {
      locations = locations.filter(l => l.isOnline === filters.isOnline);
    }

    if (filters?.engineStatus) {
      locations = locations.filter(l => filters.engineStatus!.includes(l.engineStatus));
    }

    if (filters?.withinRadius) {
      const { latitude, longitude, radius } = filters.withinRadius;
      locations = locations.filter(location => {
        const distance = this.calculateDistance(
          latitude, longitude,
          location.latitude, location.longitude
        );
        return distance <= radius;
      });
    }

    return locations.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  // Geofence management
  async createGeofence(geofenceData: Omit<Geofence, 'id' | 'createdAt' | 'updatedAt'>): Promise<Geofence> {
    await this.ensureInitialized();
    const id = `geofence-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const geofence: Geofence = {
      ...geofenceData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.geofences.set(id, geofence);
    return geofence;
  }

  async getGeofences(type?: Geofence['type']): Promise<Geofence[]> {
    await this.ensureInitialized();
    let geofences = Array.from(this.geofences.values());

    if (type) {
      geofences = geofences.filter(g => g.type === type);
    }

    return geofences.filter(g => g.isActive);
  }

  async updateGeofence(id: string, updates: Partial<Geofence>): Promise<Geofence | null> {
    await this.ensureInitialized();
    const geofence = this.geofences.get(id);
    if (!geofence) return null;

    const updatedGeofence = {
      ...geofence,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.geofences.set(id, updatedGeofence);
    return updatedGeofence;
  }

  private async checkGeofenceEvents(location: VehicleLocation): Promise<void> {
    const geofences = await this.getGeofences();
    
    for (const geofence of geofences) {
      const isInside = this.isLocationInGeofence(location, geofence);
      
      // For demo purposes, randomly trigger events
      if (Math.random() < 0.1) { // 10% chance
        const eventType = isInside ? 'ENTER' : 'EXIT';
        await this.createGeofenceEvent({
          geofenceId: geofence.id,
          carId: location.carId,
          eventType,
          location: {
            latitude: location.latitude,
            longitude: location.longitude
          },
          timestamp: location.timestamp,
          notificationSent: false
        });
      }
    }
  }

  private isLocationInGeofence(location: VehicleLocation, geofence: Geofence): boolean {
    if (geofence.radius) {
      // Circular geofence
      const distance = this.calculateDistance(
        location.latitude, location.longitude,
        geofence.coordinates[0].latitude, geofence.coordinates[0].longitude
      );
      return distance <= geofence.radius;
    } else {
      // Polygon geofence (simplified point-in-polygon check)
      return this.pointInPolygon(
        { latitude: location.latitude, longitude: location.longitude },
        geofence.coordinates
      );
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private pointInPolygon(point: { latitude: number; longitude: number }, polygon: { latitude: number; longitude: number }[]): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      if (((polygon[i].latitude > point.latitude) !== (polygon[j].latitude > point.latitude)) &&
          (point.longitude < (polygon[j].longitude - polygon[i].longitude) * (point.latitude - polygon[i].latitude) / (polygon[j].latitude - polygon[i].latitude) + polygon[i].longitude)) {
        inside = !inside;
      }
    }
    return inside;
  }

  // Geofence events
  async createGeofenceEvent(eventData: Omit<GeofenceEvent, 'id'>): Promise<GeofenceEvent> {
    await this.ensureInitialized();
    const id = `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const event: GeofenceEvent = {
      ...eventData,
      id
    };

    this.geofenceEvents.set(id, event);
    return event;
  }

  async getGeofenceEvents(filters?: {
    geofenceId?: string;
    carId?: string;
    eventType?: GeofenceEvent['eventType'][];
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<GeofenceEvent[]> {
    await this.ensureInitialized();
    let events = Array.from(this.geofenceEvents.values());

    if (filters?.geofenceId) {
      events = events.filter(e => e.geofenceId === filters.geofenceId);
    }
    if (filters?.carId) {
      events = events.filter(e => e.carId === filters.carId);
    }
    if (filters?.eventType) {
      events = events.filter(e => filters.eventType!.includes(e.eventType));
    }
    if (filters?.startDate) {
      events = events.filter(e => new Date(e.timestamp) >= new Date(filters.startDate!));
    }
    if (filters?.endDate) {
      events = events.filter(e => new Date(e.timestamp) <= new Date(filters.endDate!));
    }

    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    if (filters?.limit) {
      events = events.slice(0, filters.limit);
    }

    return events;
  }

  // Route management
  async createRoute(routeData: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route> {
    await this.ensureInitialized();
    const id = `route-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const route: Route = {
      ...routeData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.routes.set(id, route);
    return route;
  }

  async getRoutes(filters?: {
    carId?: string;
    status?: Route['status'][];
    bookingId?: string;
    limit?: number;
  }): Promise<Route[]> {
    await this.ensureInitialized();
    let routes = Array.from(this.routes.values());

    if (filters?.carId) {
      routes = routes.filter(r => r.carId === filters.carId);
    }
    if (filters?.status) {
      routes = routes.filter(r => filters.status!.includes(r.status));
    }
    if (filters?.bookingId) {
      routes = routes.filter(r => r.bookingId === filters.bookingId);
    }

    routes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    if (filters?.limit) {
      routes = routes.slice(0, filters.limit);
    }

    return routes;
  }

  async updateRoute(id: string, updates: Partial<Route>): Promise<Route | null> {
    await this.ensureInitialized();
    const route = this.routes.get(id);
    if (!route) return null;

    const updatedRoute = {
      ...route,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.routes.set(id, updatedRoute);
    return updatedRoute;
  }

  // Fleet metrics
  async getFleetMetrics(): Promise<FleetMetrics> {
    await this.ensureInitialized();
    const locations = await this.getAllVehicleLocations();
    const routes = await this.getRoutes();
    
    const totalVehicles = locations.length;
    const activeVehicles = locations.filter(l => l.isOnline).length;
    const bookedVehicles = routes.filter(r => r.status === 'IN_PROGRESS').length;
    const availableVehicles = activeVehicles - bookedVehicles;
    
    const totalDistanceTraveled = locations.reduce((sum, l) => sum + l.mileage, 0);
    const averageUtilization = activeVehicles / totalVehicles;
    
    // Mock additional metrics
    const completedRoutes = routes.filter(r => r.status === 'COMPLETED');
    const averageTripDuration = completedRoutes.length > 0 
      ? completedRoutes.reduce((sum, r) => sum + (r.actualDuration || r.estimatedDuration), 0) / completedRoutes.length 
      : 0;

    // Sample hotspots
    const hotspots = [
      { name: 'JFK Airport', latitude: 40.6413, longitude: -73.7781, activityCount: 85 },
      { name: 'Times Square', latitude: 40.7505, longitude: -73.9934, activityCount: 72 },
      { name: 'Central Park', latitude: 40.7589, longitude: -73.9851, activityCount: 58 }
    ];

    return {
      totalVehicles,
      activeVehicles,
      availableVehicles,
      bookedVehicles,
      maintenanceVehicles: totalVehicles - activeVehicles,
      averageUtilization,
      totalDistanceTraveled,
      averageFuelEfficiency: 8.5, // L/100km
      totalFuelConsumed: totalDistanceTraveled * 0.085,
      co2EmissionsSaved: 2400, // kg for electric vehicles
      activeRoutes: routes.filter(r => r.status === 'IN_PROGRESS').length,
      completedTrips: completedRoutes.length,
      averageTripDuration,
      hotspots
    };
  }
}

export const gpsFleetDb = new GPSFleetDatabase();