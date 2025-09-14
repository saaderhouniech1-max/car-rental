import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { DashboardWidget, WidgetType, ChartType, DataSource } from './entities/dashboard-widget.entity';
import { DashboardMetric, MetricType, MetricCategory } from './entities/dashboard-metric.entity';
import { DashboardAlert, AlertType, AlertStatus, AlertCategory } from './entities/dashboard-alert.entity';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking, BookingStatus } from '../../../entities/booking.entity';

@Injectable()
export class SmartDashboardService {
  private readonly logger = new Logger(SmartDashboardService.name);

  constructor(
    @InjectRepository(DashboardWidget)
    private dashboardWidgetRepository: Repository<DashboardWidget>,
    @InjectRepository(DashboardMetric)
    private dashboardMetricRepository: Repository<DashboardMetric>,
    @InjectRepository(DashboardAlert)
    private dashboardAlertRepository: Repository<DashboardAlert>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  // Widget Management
  async createWidget(widgetData: Partial<DashboardWidget>): Promise<DashboardWidget> {
    const widget = this.dashboardWidgetRepository.create(widgetData);
    return await this.dashboardWidgetRepository.save(widget);
  }

  async getUserWidgets(userId: string): Promise<DashboardWidget[]> {
    return await this.dashboardWidgetRepository.find({
      where: { userId, isVisible: true },
      order: { positionY: 'ASC', positionX: 'ASC' },
    });
  }

  async updateWidget(widgetId: string, updateData: Partial<DashboardWidget>): Promise<DashboardWidget> {
    await this.dashboardWidgetRepository.update(widgetId, updateData);
    return await this.dashboardWidgetRepository.findOne({ where: { id: widgetId } });
  }

  async deleteWidget(widgetId: string): Promise<void> {
    await this.dashboardWidgetRepository.delete(widgetId);
  }

  // Metrics Management
  async createMetric(metricData: Partial<DashboardMetric>): Promise<DashboardMetric> {
    const metric = this.dashboardMetricRepository.create(metricData);
    return await this.dashboardMetricRepository.save(metric);
  }

  async getMetrics(category?: MetricCategory): Promise<DashboardMetric[]> {
    const query = this.dashboardMetricRepository.createQueryBuilder('metric')
      .where('metric.isActive = :isActive', { isActive: true });

    if (category) {
      query.andWhere('metric.category = :category', { category });
    }

    return await query.orderBy('metric.timestamp', 'DESC').getMany();
  }

  async updateMetric(metricId: string, updateData: Partial<DashboardMetric>): Promise<DashboardMetric> {
    await this.dashboardMetricRepository.update(metricId, updateData);
    return await this.dashboardMetricRepository.findOne({ where: { id: metricId } });
  }

  // Alert Management
  async createAlert(alertData: Partial<DashboardAlert>): Promise<DashboardAlert> {
    const alert = this.dashboardAlertRepository.create(alertData);
    return await this.dashboardAlertRepository.save(alert);
  }

  async getUserAlerts(userId: string, status?: AlertStatus): Promise<DashboardAlert[]> {
    const query = this.dashboardAlertRepository.createQueryBuilder('alert')
      .where('alert.userId = :userId', { userId });

    if (status) {
      query.andWhere('alert.status = :status', { status });
    }

    return await query.orderBy('alert.createdAt', 'DESC').getMany();
  }

  async updateAlertStatus(alertId: string, status: AlertStatus, userId?: string): Promise<DashboardAlert> {
    const updateData: any = { status };
    
    if (status === AlertStatus.ACKNOWLEDGED) {
      updateData.acknowledgedAt = new Date();
      updateData.acknowledgedBy = userId;
    } else if (status === AlertStatus.RESOLVED) {
      updateData.resolvedAt = new Date();
      updateData.resolvedBy = userId;
    }

    await this.dashboardAlertRepository.update(alertId, updateData);
    return await this.dashboardAlertRepository.findOne({ where: { id: alertId } });
  }

  // Smart Analytics
  async generateDashboardData(userId: string): Promise<any> {
    try {
      const widgets = await this.getUserWidgets(userId);
      const metrics = await this.getMetrics();
      const alerts = await this.getUserAlerts(userId, AlertStatus.ACTIVE);

      const dashboardData = {
        widgets: await this.populateWidgetData(widgets),
        metrics: await this.calculateMetrics(),
        alerts,
        summary: await this.generateSummary(),
        insights: await this.generateInsights(),
      };

      return dashboardData;
    } catch (error) {
      this.logger.error('Failed to generate dashboard data', error);
      throw error;
    }
  }

  private async populateWidgetData(widgets: DashboardWidget[]): Promise<any[]> {
    const populatedWidgets = [];

    for (const widget of widgets) {
      try {
        const data = await this.getWidgetData(widget);
        populatedWidgets.push({
          ...widget,
          data,
          lastRefreshed: new Date(),
        });
      } catch (error) {
        this.logger.error(`Failed to populate widget ${widget.id}`, error);
        populatedWidgets.push({
          ...widget,
          data: null,
          error: error.message,
        });
      }
    }

    return populatedWidgets;
  }

  private async getWidgetData(widget: DashboardWidget): Promise<any> {
    switch (widget.dataSource) {
      case DataSource.BOOKINGS:
        return await this.getBookingData(widget.dataQuery);
      case DataSource.REVENUE:
        return await this.getRevenueData(widget.dataQuery);
      case DataSource.CARS:
        return await this.getCarData(widget.dataQuery);
      case DataSource.USERS:
        return await this.getUserData(widget.dataQuery);
      case DataSource.TRAFFIC:
        return await this.getTrafficData(widget.dataQuery);
      case DataSource.CHAT:
        return await this.getChatData(widget.dataQuery);
      case DataSource.NOTIFICATIONS:
        return await this.getNotificationData(widget.dataQuery);
      default:
        return null;
    }
  }

  private async getBookingData(query: any): Promise<any> {
    const { period = '7d', groupBy = 'day' } = query;
    
    // Get bookings for the specified period
    const startDate = this.getStartDate(period);
    const bookings = await this.bookingRepository.find({
      where: {
        created_at: MoreThanOrEqual(startDate),
      },
    });

    // Group bookings by specified criteria
    const groupedData = this.groupBookings(bookings, groupBy);

    return {
      labels: Object.keys(groupedData),
      datasets: [{
        label: 'Bookings',
        data: Object.values(groupedData),
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      }],
    };
  }

  private async getRevenueData(query: any): Promise<any> {
    const { period = '7d', groupBy = 'day' } = query;
    
    const startDate = this.getStartDate(period);
    const bookings = await this.bookingRepository.find({
      where: {
        created_at: MoreThanOrEqual(startDate),
        status: BookingStatus.COMPLETED,
      },
      relations: ['car'],
    });

    // Calculate revenue
    const revenueData = {};
    bookings.forEach(booking => {
      const key = this.getGroupKey(booking.created_at, groupBy);
      const revenue = booking.total_amount || 0;
      revenueData[key] = (revenueData[key] || 0) + revenue;
    });

    return {
      labels: Object.keys(revenueData),
      datasets: [{
        label: 'Revenue (SAR)',
        data: Object.values(revenueData),
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      }],
    };
  }

  private async getCarData(query: any): Promise<any> {
    const cars = await this.carRepository.find();
    
    // Group cars by type
    const carTypes = {};
    cars.forEach(car => {
      carTypes[car.fuel_type] = (carTypes[car.fuel_type] || 0) + 1;
    });

    return {
      labels: Object.keys(carTypes),
      datasets: [{
        label: 'Cars by Type',
        data: Object.values(carTypes),
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
        ],
        borderWidth: 1,
      }],
    };
  }

  private async getUserData(query: any): Promise<any> {
    const { period = '7d' } = query;
    const startDate = this.getStartDate(period);
    
    const users = await this.userRepository.find({
      where: {
        created_at: MoreThanOrEqual(startDate),
      },
    });

    // Group users by registration date
    const userData = {};
    users.forEach(user => {
      const key = this.getGroupKey(user.created_at, 'day');
      userData[key] = (userData[key] || 0) + 1;
    });

    return {
      labels: Object.keys(userData),
      datasets: [{
        label: 'New Users',
        data: Object.values(userData),
        backgroundColor: 'rgba(255, 159, 64, 0.2)',
        borderColor: 'rgba(255, 159, 64, 1)',
        borderWidth: 1,
      }],
    };
  }

  private async getTrafficData(query: any): Promise<any> {
    // Simplified traffic data (in real implementation, use actual traffic data)
    const trafficData = {
      labels: ['00:00', '06:00', '12:00', '18:00', '24:00'],
      datasets: [{
        label: 'Website Traffic',
        data: [120, 80, 200, 180, 150],
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1,
      }],
    };

    return trafficData;
  }

  private async getChatData(query: any): Promise<any> {
    // Simplified chat data (in real implementation, use actual chat data)
    const chatData = {
      labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      datasets: [{
        label: 'Chat Sessions',
        data: [45, 52, 38, 61, 55, 48, 42],
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1,
      }],
    };

    return chatData;
  }

  private async getNotificationData(query: any): Promise<any> {
    // Simplified notification data (in real implementation, use actual notification data)
    const notificationData = {
      labels: ['Sent', 'Delivered', 'Read', 'Failed'],
      datasets: [{
        label: 'Notifications',
        data: [1200, 1150, 980, 50],
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(255, 99, 132, 0.2)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      }],
    };

    return notificationData;
  }

  private async calculateMetrics(): Promise<DashboardMetric[]> {
    const metrics = [];

    // Calculate booking metrics
    const totalBookings = await this.bookingRepository.count();
    const todayBookings = await this.bookingRepository.count({
      where: {
        created_at: MoreThanOrEqual(new Date(new Date().setHours(0, 0, 0, 0))),
      },
    });

    metrics.push(
      await this.createMetric({
        name: 'Total Bookings',
        type: MetricType.COUNT,
        category: MetricCategory.BOOKINGS,
        value: totalBookings,
        unit: 'bookings',
        timestamp: new Date(),
      }),
    );

    metrics.push(
      await this.createMetric({
        name: 'Today\'s Bookings',
        type: MetricType.COUNT,
        category: MetricCategory.BOOKINGS,
        value: todayBookings,
        unit: 'bookings',
        timestamp: new Date(),
      }),
    );

    // Calculate revenue metrics
    const completedBookings = await this.bookingRepository.find({
      where: { status: BookingStatus.COMPLETED },
      relations: ['car'],
    });

          const totalRevenue = completedBookings.reduce((sum, booking) => sum + (booking.total_amount || 0), 0);
    const todayRevenue = completedBookings
      .filter(booking => booking.created_at >= new Date(new Date().setHours(0, 0, 0, 0)))
      .reduce((sum, booking) => sum + (booking.total_amount || 0), 0);

    metrics.push(
      await this.createMetric({
        name: 'Total Revenue',
        type: MetricType.SUM,
        category: MetricCategory.REVENUE,
        value: totalRevenue,
        unit: 'SAR',
        timestamp: new Date(),
      }),
    );

    metrics.push(
      await this.createMetric({
        name: 'Today\'s Revenue',
        type: MetricType.SUM,
        category: MetricCategory.REVENUE,
        value: todayRevenue,
        unit: 'SAR',
        timestamp: new Date(),
      }),
    );

    return metrics;
  }

  private async generateSummary(): Promise<any> {
    const totalUsers = await this.userRepository.count();
    const totalCars = await this.carRepository.count();
    const availableCars = await this.carRepository.count({ where: { isAvailable: true } });
    const totalBookings = await this.bookingRepository.count();

    return {
      totalUsers,
      totalCars,
      availableCars,
      totalBookings,
      utilizationRate: totalCars > 0 ? ((totalCars - availableCars) / totalCars) * 100 : 0,
    };
  }



  // Helper methods
  private getStartDate(period: string): Date {
    const now = new Date();
    switch (period) {
      case '1d':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
  }

  private groupBookings(bookings: any[], groupBy: string): Record<string, number> {
    const grouped = {};
    bookings.forEach(booking => {
      const key = this.getGroupKey(booking.createdAt, groupBy);
      grouped[key] = (grouped[key] || 0) + 1;
    });
    return grouped;
  }

  private getGroupKey(date: Date, groupBy: string): string {
    switch (groupBy) {
      case 'hour':
        return date.toISOString().slice(0, 13) + ':00';
      case 'day':
        return date.toISOString().slice(0, 10);
      case 'week':
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        return weekStart.toISOString().slice(0, 10);
      case 'month':
        return date.toISOString().slice(0, 7);
      default:
        return date.toISOString().slice(0, 10);
    }
  }

  // Smart Alert Generation
  async generateSmartAlerts(): Promise<void> {
    try {
      // Check for low car availability
      const totalCars = await this.carRepository.count();
      const availableCars = await this.carRepository.count({ where: { isAvailable: true } });
      
      if (availableCars / totalCars < 0.2) {
        await this.createAlert({
          userId: 'system',
          title: 'Low Car Availability',
          message: `Only ${availableCars} out of ${totalCars} cars are available.`,
          type: AlertType.WARNING,
          category: AlertCategory.CAR,
          priority: 3,
        });
      }

      // Check for high booking volume
      const todayBookings = await this.bookingRepository.count({
        where: {
          created_at: MoreThanOrEqual(new Date(new Date().setHours(0, 0, 0, 0))),
        },
      });

      if (todayBookings > 50) {
        await this.createAlert({
          userId: 'system',
          title: 'High Booking Volume',
          message: `${todayBookings} bookings today. Consider increasing capacity.`,
          type: AlertType.INFO,
          category: AlertCategory.BOOKING,
          priority: 2,
        });
      }

      // Check for system performance
      // (In real implementation, check actual system metrics)
      await this.createAlert({
        userId: 'system',
        title: 'System Performance',
        message: 'All systems operating normally.',
        type: AlertType.SUCCESS,
        category: AlertCategory.SYSTEM,
        priority: 1,
      });

    } catch (error) {
      this.logger.error('Failed to generate smart alerts', error);
    }
  }

  async generateInsights(): Promise<any> {
    try {
      const totalBookings = await this.bookingRepository.count();
      const totalRevenue = await this.calculateTotalRevenue();
      const averageBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0;
      
      return {
        totalBookings,
        totalRevenue,
        averageBookingValue,
        topPerformingCars: await this.getTopPerformingCars(),
        userEngagement: await this.getUserEngagement(),
        marketTrends: await this.getMarketTrends(),
      };
    } catch (error) {
      this.logger.error('Failed to generate insights', error);
      return { error: 'Failed to generate insights' };
    }
  }

  async getDashboardAnalytics(): Promise<any> {
    try {
      const totalUsers = await this.userRepository.count();
      const totalCars = await this.carRepository.count();
      const totalBookings = await this.bookingRepository.count();
      const totalRevenue = await this.calculateTotalRevenue();
      
      return {
        totalUsers,
        totalCars,
        totalBookings,
        totalRevenue,
        averageRating: 4.5, // Mock data
        conversionRate: 0.15, // Mock data
        monthlyGrowth: 0.12, // Mock data
      };
    } catch (error) {
      this.logger.error('Failed to get dashboard analytics', error);
      return { error: 'Failed to get analytics' };
    }
  }

  async configureWidget(widgetId: string, configuration: any): Promise<DashboardWidget> {
    try {
      const widget = await this.dashboardWidgetRepository.findOne({ where: { id: widgetId } });
      if (!widget) {
        throw new Error('Widget not found');
      }
      
      widget.configuration = { ...widget.configuration, ...configuration };
      return await this.dashboardWidgetRepository.save(widget);
    } catch (error) {
      this.logger.error('Failed to configure widget', error);
      throw error;
    }
  }

  private async calculateTotalRevenue(): Promise<number> {
    const bookings = await this.bookingRepository.find({
      where: { status: BookingStatus.COMPLETED },
    });
    return bookings.reduce((sum, booking) => sum + (booking.total_amount || 0), 0);
  }

  private async getTopPerformingCars(): Promise<any[]> {
    const cars = await this.carRepository.find({
      relations: ['bookings'],
    });
    
    return cars
      .map(car => ({
        id: car.id,
        name: `${car.brand} ${car.model}`,
        bookings: car.bookings.length,
        revenue: car.bookings.reduce((sum, booking) => sum + (booking.total_amount || 0), 0),
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }

  private async getUserEngagement(): Promise<any> {
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.userRepository.count({
      where: { is_active: true },
    });
    
    return {
      totalUsers,
      activeUsers,
      engagementRate: totalUsers > 0 ? activeUsers / totalUsers : 0,
    };
  }

  private async getMarketTrends(): Promise<any> {
    // Mock market trends data
    return {
      seasonalTrends: { summer: 0.3, winter: 0.2, spring: 0.25, autumn: 0.25 },
      popularCarTypes: { sedan: 0.4, suv: 0.35, sports: 0.15, luxury: 0.1 },
      priceTrends: { increasing: 0.05, stable: 0.8, decreasing: 0.15 },
    };
  }
}
