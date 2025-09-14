/**
 * Advanced Mobile Push Notifications System
 * Provides comprehensive push notification functionality with device management
 */

export interface PushDevice {
  id: string;
  userId: string;
  deviceToken: string;
  platform: 'iOS' | 'Android' | 'Web';
  deviceInfo: {
    model?: string;
    osVersion?: string;
    appVersion: string;
    timezone: string;
    language: string;
  };
  isActive: boolean;
  lastActiveAt: string;
  registeredAt: string;
  updatedAt: string;
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  imageUrl?: string;
  actionUrl?: string;
  category: 'BOOKING' | 'PAYMENT' | 'PROMOTION' | 'SYSTEM' | 'REMINDER' | 'EMERGENCY';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
  scheduledFor?: string;
  expiresAt?: string;
  customData?: Record<string, any>;
  createdAt: string;
}

export interface PushCampaign {
  id: string;
  name: string;
  description: string;
  notification: Omit<PushNotification, 'id' | 'createdAt'>;
  targeting: {
    userIds?: string[];
    segments?: string[];
    platforms?: ('iOS' | 'Android' | 'Web')[];
    locations?: string[];
    languages?: string[];
    deviceTypes?: string[];
  };
  schedule: {
    type: 'IMMEDIATE' | 'SCHEDULED' | 'RECURRING';
    sendAt?: string;
    timezone?: string;
    recurring?: {
      frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
      daysOfWeek?: number[];
      time?: string;
      endDate?: string;
    };
  };
  status: 'DRAFT' | 'SCHEDULED' | 'SENDING' | 'SENT' | 'CANCELLED';
  stats: {
    totalTargeted: number;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    failed: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PushStats {
  totalDevices: number;
  activeDevices: number;
  platformBreakdown: { platform: string; count: number }[];
  campaignsSent: number;
  totalNotificationsSent: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  recentCampaigns: {
    id: string;
    name: string;
    sent: number;
    openRate: number;
    sentAt: string;
  }[];
  topPerformingCategories: {
    category: string;
    sent: number;
    openRate: number;
    clickRate: number;
  }[];
}

// In-memory push notifications database
class PushNotificationDatabase {
  private devices: Map<string, PushDevice> = new Map();
  private campaigns: Map<string, PushCampaign> = new Map();
  private notifications: Map<string, PushNotification> = new Map();
  private initialized = false;

  constructor() {}

  private async ensureInitialized() {
    if (this.initialized) return;
    await this.initializeDefaultData();
    this.initialized = true;
  }

  private async initializeDefaultData() {
    // Sample devices
    const sampleDevices: PushDevice[] = [
      {
        id: 'device-1',
        userId: 'user-1',
        deviceToken: 'token_abc123_ios',
        platform: 'iOS',
        deviceInfo: {
          model: 'iPhone 15 Pro',
          osVersion: '17.2',
          appVersion: '2.1.0',
          timezone: 'America/New_York',
          language: 'en'
        },
        isActive: true,
        lastActiveAt: new Date().toISOString(),
        registeredAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'device-2',
        userId: 'user-1',
        deviceToken: 'token_def456_android',
        platform: 'Android',
        deviceInfo: {
          model: 'Samsung Galaxy S24',
          osVersion: '14',
          appVersion: '2.1.0',
          timezone: 'America/New_York',
          language: 'en'
        },
        isActive: true,
        lastActiveAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        registeredAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'device-3',
        userId: 'admin-1',
        deviceToken: 'token_ghi789_web',
        platform: 'Web',
        deviceInfo: {
          appVersion: '2.1.0',
          timezone: 'UTC',
          language: 'en'
        },
        isActive: true,
        lastActiveAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        registeredAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    sampleDevices.forEach(device => this.devices.set(device.id, device));

    // Sample campaigns
    const sampleCampaigns: PushCampaign[] = [
      {
        id: 'campaign-1',
        name: 'Weekend Special Offers',
        description: 'Promote weekend car rental discounts',
        notification: {
          title: '🚗 Weekend Special: 20% Off!',
          body: 'Book your perfect weekend ride and save 20% on all rentals. Limited time offer!',
          imageUrl: 'https://example.com/weekend-special.jpg',
          actionUrl: '/cars?promotion=weekend20',
          category: 'PROMOTION',
          priority: 'HIGH',
          customData: {
            promotionCode: 'WEEKEND20',
            discountPercent: 20
          }
        },
        targeting: {
          segments: ['weekend-travelers', 'price-conscious'],
          platforms: ['iOS', 'Android']
        },
        schedule: {
          type: 'RECURRING',
          timezone: 'America/New_York',
          recurring: {
            frequency: 'WEEKLY',
            daysOfWeek: [5], // Friday
            time: '10:00',
            endDate: '2025-03-31'
          }
        },
        status: 'SENT',
        stats: {
          totalTargeted: 1250,
          sent: 1180,
          delivered: 1120,
          opened: 580,
          clicked: 145,
          failed: 70
        },
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'campaign-2',
        name: 'Booking Reminder - 24h',
        description: 'Remind users about upcoming bookings',
        notification: {
          title: 'Your rental starts tomorrow!',
          body: 'Don\'t forget to pick up your {carBrand} {carModel} tomorrow at {pickupTime}.',
          category: 'REMINDER',
          priority: 'NORMAL',
          customData: {
            bookingId: '{bookingId}',
            reminderType: '24h'
          }
        },
        targeting: {
          platforms: ['iOS', 'Android', 'Web']
        },
        schedule: {
          type: 'IMMEDIATE'
        },
        status: 'SENT',
        stats: {
          totalTargeted: 45,
          sent: 45,
          delivered: 43,
          opened: 38,
          clicked: 28,
          failed: 2
        },
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    sampleCampaigns.forEach(campaign => this.campaigns.set(campaign.id, campaign));
  }

  // Device management
  async registerDevice(deviceData: Omit<PushDevice, 'id' | 'registeredAt' | 'updatedAt'>): Promise<PushDevice> {
    await this.ensureInitialized();
    
    // Check if device already exists for this user
    const existingDevice = Array.from(this.devices.values())
      .find(d => d.userId === deviceData.userId && d.deviceToken === deviceData.deviceToken);
    
    if (existingDevice) {
      // Update existing device
      const updatedDevice = {
        ...existingDevice,
        ...deviceData,
        lastActiveAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.devices.set(existingDevice.id, updatedDevice);
      return updatedDevice;
    }

    const id = `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const device: PushDevice = {
      ...deviceData,
      id,
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.devices.set(id, device);
    return device;
  }

  async getUserDevices(userId: string): Promise<PushDevice[]> {
    await this.ensureInitialized();
    return Array.from(this.devices.values())
      .filter(d => d.userId === userId && d.isActive)
      .sort((a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime());
  }

  async updateDeviceActivity(deviceId: string): Promise<boolean> {
    await this.ensureInitialized();
    const device = this.devices.get(deviceId);
    if (!device) return false;

    device.lastActiveAt = new Date().toISOString();
    device.updatedAt = new Date().toISOString();
    this.devices.set(deviceId, device);
    return true;
  }

  async deactivateDevice(deviceId: string): Promise<boolean> {
    await this.ensureInitialized();
    const device = this.devices.get(deviceId);
    if (!device) return false;

    device.isActive = false;
    device.updatedAt = new Date().toISOString();
    this.devices.set(deviceId, device);
    return true;
  }

  // Campaign management
  async createCampaign(campaignData: Omit<PushCampaign, 'id' | 'stats' | 'createdAt' | 'updatedAt'>): Promise<PushCampaign> {
    await this.ensureInitialized();
    const id = `campaign-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const campaign: PushCampaign = {
      ...campaignData,
      id,
      stats: {
        totalTargeted: 0,
        sent: 0,
        delivered: 0,
        opened: 0,
        clicked: 0,
        failed: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.campaigns.set(id, campaign);
    return campaign;
  }

  async getCampaigns(filters?: {
    status?: PushCampaign['status'][];
    category?: string[];
    limit?: number;
    offset?: number;
  }): Promise<PushCampaign[]> {
    await this.ensureInitialized();
    let campaigns = Array.from(this.campaigns.values());

    if (filters?.status) {
      campaigns = campaigns.filter(c => filters.status!.includes(c.status));
    }
    if (filters?.category) {
      campaigns = campaigns.filter(c => filters.category!.includes(c.notification.category));
    }

    campaigns.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    if (filters?.offset || filters?.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || campaigns.length;
      campaigns = campaigns.slice(offset, offset + limit);
    }

    return campaigns;
  }

  async getCampaignById(id: string): Promise<PushCampaign | null> {
    await this.ensureInitialized();
    return this.campaigns.get(id) || null;
  }

  async updateCampaign(id: string, updates: Partial<PushCampaign>): Promise<PushCampaign | null> {
    await this.ensureInitialized();
    const campaign = this.campaigns.get(id);
    if (!campaign) return null;

    const updatedCampaign = {
      ...campaign,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.campaigns.set(id, updatedCampaign);
    return updatedCampaign;
  }

  // Notification sending
  async sendNotification(
    userId: string,
    notification: Omit<PushNotification, 'id' | 'createdAt'>
  ): Promise<{ success: boolean; devicesSent: number; devicesReached: string[] }> {
    await this.ensureInitialized();
    
    const userDevices = await this.getUserDevices(userId);
    if (userDevices.length === 0) {
      return { success: false, devicesSent: 0, devicesReached: [] };
    }

    // Create notification record
    const notificationId = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const fullNotification: PushNotification = {
      ...notification,
      id: notificationId,
      createdAt: new Date().toISOString()
    };

    this.notifications.set(notificationId, fullNotification);

    // Simulate sending to devices
    const devicesReached: string[] = [];
    for (const device of userDevices) {
      // Simulate 95% delivery success rate
      if (Math.random() > 0.05) {
        devicesReached.push(device.id);
        await this.updateDeviceActivity(device.id);
      }
    }

    return {
      success: devicesReached.length > 0,
      devicesSent: userDevices.length,
      devicesReached
    };
  }

  async sendCampaign(campaignId: string): Promise<{ success: boolean; results: any }> {
    await this.ensureInitialized();
    
    const campaign = this.campaigns.get(campaignId);
    if (!campaign) {
      return { success: false, results: { error: 'Campaign not found' } };
    }

    // Get target devices based on campaign targeting
    const targetDevices = await this.getTargetDevices(campaign.targeting);
    
    // Simulate sending
    const stats = {
      totalTargeted: targetDevices.length,
      sent: 0,
      delivered: 0,
      opened: 0,
      clicked: 0,
      failed: 0
    };

    for (const device of targetDevices) {
      stats.sent++;
      
      // Simulate delivery (95% success rate)
      if (Math.random() > 0.05) {
        stats.delivered++;
        
        // Simulate opens (45% open rate)
        if (Math.random() < 0.45) {
          stats.opened++;
          
          // Simulate clicks (25% click-through rate of opens)
          if (Math.random() < 0.25) {
            stats.clicked++;
          }
        }
      } else {
        stats.failed++;
      }
    }

    // Update campaign stats
    campaign.stats = stats;
    campaign.status = 'SENT';
    campaign.updatedAt = new Date().toISOString();
    this.campaigns.set(campaignId, campaign);

    return { success: true, results: stats };
  }

  private async getTargetDevices(targeting: PushCampaign['targeting']): Promise<PushDevice[]> {
    await this.ensureInitialized();
    let devices = Array.from(this.devices.values()).filter(d => d.isActive);

    if (targeting.userIds) {
      devices = devices.filter(d => targeting.userIds!.includes(d.userId));
    }

    if (targeting.platforms) {
      devices = devices.filter(d => targeting.platforms!.includes(d.platform));
    }

    if (targeting.languages) {
      devices = devices.filter(d => targeting.languages!.includes(d.deviceInfo.language));
    }

    return devices;
  }

  // Analytics
  async getPushStats(): Promise<PushStats> {
    await this.ensureInitialized();
    
    const allDevices = Array.from(this.devices.values());
    const activeDevices = allDevices.filter(d => d.isActive);
    const allCampaigns = Array.from(this.campaigns.values());
    const sentCampaigns = allCampaigns.filter(c => c.status === 'SENT');

    // Platform breakdown
    const platformCounts = activeDevices.reduce((acc, device) => {
      acc[device.platform] = (acc[device.platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const platformBreakdown = Object.entries(platformCounts)
      .map(([platform, count]) => ({ platform, count }));

    // Calculate overall rates
    const totalSent = sentCampaigns.reduce((sum, c) => sum + c.stats.sent, 0);
    const totalDelivered = sentCampaigns.reduce((sum, c) => sum + c.stats.delivered, 0);
    const totalOpened = sentCampaigns.reduce((sum, c) => sum + c.stats.opened, 0);
    const totalClicked = sentCampaigns.reduce((sum, c) => sum + c.stats.clicked, 0);

    const deliveryRate = totalSent > 0 ? (totalDelivered / totalSent) : 0;
    const openRate = totalDelivered > 0 ? (totalOpened / totalDelivered) : 0;
    const clickRate = totalOpened > 0 ? (totalClicked / totalOpened) : 0;

    // Recent campaigns
    const recentCampaigns = sentCampaigns
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5)
      .map(campaign => ({
        id: campaign.id,
        name: campaign.name,
        sent: campaign.stats.sent,
        openRate: campaign.stats.delivered > 0 ? (campaign.stats.opened / campaign.stats.delivered) : 0,
        sentAt: campaign.updatedAt
      }));

    // Top performing categories
    const categoryStats = sentCampaigns.reduce((acc, campaign) => {
      const category = campaign.notification.category;
      if (!acc[category]) {
        acc[category] = { sent: 0, delivered: 0, opened: 0, clicked: 0 };
      }
      acc[category].sent += campaign.stats.sent;
      acc[category].delivered += campaign.stats.delivered;
      acc[category].opened += campaign.stats.opened;
      acc[category].clicked += campaign.stats.clicked;
      return acc;
    }, {} as Record<string, any>);

    const topPerformingCategories = Object.entries(categoryStats)
      .map(([category, stats]) => ({
        category,
        sent: stats.sent,
        openRate: stats.delivered > 0 ? (stats.opened / stats.delivered) : 0,
        clickRate: stats.opened > 0 ? (stats.clicked / stats.opened) : 0
      }))
      .sort((a, b) => b.openRate - a.openRate);

    return {
      totalDevices: allDevices.length,
      activeDevices: activeDevices.length,
      platformBreakdown,
      campaignsSent: sentCampaigns.length,
      totalNotificationsSent: totalSent,
      deliveryRate,
      openRate,
      clickRate,
      recentCampaigns,
      topPerformingCategories
    };
  }
}

export const pushNotificationDb = new PushNotificationDatabase();