import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface PushNotificationPayload {
  title: string;
  message: string;
  data?: Record<string, any>;
  priority?: 'high' | 'normal';
}

export interface FCMResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private readonly fcmApiKey: string;

  constructor(private configService: ConfigService) {
    this.fcmApiKey = this.configService.get<string>('FIREBASE_FCM_API_KEY');
  }

  async sendPushNotification(
    deviceToken: string,
    payload: PushNotificationPayload
  ): Promise<FCMResponse> {
    try {
      // Mock FCM implementation - replace with actual Firebase Admin SDK
      const fcmPayload = {
        to: deviceToken,
        notification: {
          title: payload.title,
          body: payload.message,
        },
        data: payload.data || {},
        priority: payload.priority || 'normal',
      };

      // Simulate FCM API call
      const response = await this.sendFCMRequest(fcmPayload);

      this.logger.log(`Push notification sent successfully to ${deviceToken}`);
      return {
        success: true,
        messageId: response.message_id,
      };
    } catch (error) {
      this.logger.error(`Failed to send push notification: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async sendPushNotificationToMultiple(
    deviceTokens: string[],
    payload: PushNotificationPayload
  ): Promise<FCMResponse[]> {
    const results: FCMResponse[] = [];

    for (const token of deviceTokens) {
      const result = await this.sendPushNotification(token, payload);
      results.push(result);
    }

    return results;
  }

  async sendTopicNotification(
    topic: string,
    payload: PushNotificationPayload
  ): Promise<FCMResponse> {
    try {
      const fcmPayload = {
        to: `/topics/${topic}`,
        notification: {
          title: payload.title,
          body: payload.message,
        },
        data: payload.data || {},
        priority: payload.priority || 'normal',
      };

      const response = await this.sendFCMRequest(fcmPayload);

      this.logger.log(`Topic notification sent successfully to ${topic}`);
      return {
        success: true,
        messageId: response.message_id,
      };
    } catch (error) {
      this.logger.error(`Failed to send topic notification: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async subscribeToTopic(deviceToken: string, topic: string): Promise<boolean> {
    try {
      // Mock FCM topic subscription
      this.logger.log(`Device ${deviceToken} subscribed to topic ${topic}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to subscribe to topic: ${error.message}`);
      return false;
    }
  }

  async unsubscribeFromTopic(deviceToken: string, topic: string): Promise<boolean> {
    try {
      // Mock FCM topic unsubscription
      this.logger.log(`Device ${deviceToken} unsubscribed from topic ${topic}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to unsubscribe from topic: ${error.message}`);
      return false;
    }
  }

  private async sendFCMRequest(payload: any): Promise<any> {
    // Mock FCM API request - replace with actual implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          message_id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        });
      }, 100);
    });
  }

  // Helper method to validate FCM token format
  isValidFCMToken(token: string): boolean {
    // Basic FCM token validation
    return token && token.length > 100 && token.includes(':');
  }

  // Helper method to get FCM configuration
  getFCMConfig() {
    return {
      apiKey: this.fcmApiKey,
      projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
      messagingSenderId: this.configService.get<string>('FIREBASE_SENDER_ID'),
    };
  }
}
