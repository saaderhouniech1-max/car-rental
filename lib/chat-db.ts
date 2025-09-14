/**
 * Advanced Real-time Chat Support System
 * Provides comprehensive chat functionality with AI assistance
 */

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: 'USER' | 'AGENT' | 'AI_BOT';
  message: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'VOICE' | 'VIDEO' | 'LOCATION' | 'SYSTEM';
  metadata?: {
    fileName?: string;
    fileSize?: number;
    mimeType?: string;
    duration?: number; // for voice/video
    coordinates?: { lat: number; lng: number }; // for location
    aiContext?: any; // AI processing context
  };
  isRead: boolean;
  readAt?: string;
  editedAt?: string;
  originalMessage?: string;
  reactions: MessageReaction[];
  attachments: ChatAttachment[];
  aiGenerated: boolean;
  confidence?: number; // AI confidence score
  sentiment?: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatConversation {
  id: string;
  userId: string;
  agentId?: string;
  type: 'SUPPORT' | 'SALES' | 'TECHNICAL' | 'EMERGENCY' | 'FEEDBACK';
  status: 'WAITING' | 'ACTIVE' | 'RESOLVED' | 'CLOSED' | 'ESCALATED';
  subject: string;
  category: 'BOOKING' | 'PAYMENT' | 'TECHNICAL' | 'GENERAL' | 'COMPLAINT' | 'COMPLIMENT';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  language: string;
  messageCount: number;
  lastMessageAt: string;
  averageResponseTime: number;
  customerSatisfactionRating?: number;
  resolutionTime?: number;
  tags: string[];
  aiAssistanceUsed: boolean;
  escalationReason?: string;
  relatedBookingId?: string;
  relatedCarId?: string;
  metadata: {
    userDevice?: string;
    userLocation?: { lat: number; lng: number };
    referrer?: string;
    sessionId?: string;
  };
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
}

export interface ChatAgent {
  id: string;
  userId: string;
  name: string;
  email: string;
  status: 'ONLINE' | 'AWAY' | 'BUSY' | 'OFFLINE';
  specialties: string[];
  languages: string[];
  averageResponseTime: number;
  customerRating: number;
  totalConversations: number;
  activeConversations: number;
  maxConcurrentChats: number;
  workingHours: {
    start: string;
    end: string;
    timezone: string;
    workingDays: number[];
  };
  lastActiveAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  reaction: 'LIKE' | 'DISLIKE' | 'HELPFUL' | 'NOT_HELPFUL' | 'SOLVED';
  createdAt: string;
}

export interface ChatAttachment {
  id: string;
  messageId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  thumbnailUrl?: string;
  uploadedAt: string;
}

export interface ChatStats {
  totalConversations: number;
  activeConversations: number;
  averageResponseTime: number;
  customerSatisfactionAverage: number;
  resolutionRate: number;
  averageResolutionTime: number;
  aiAssistanceUsage: number;
  topCategories: { category: string; count: number }[];
  agentPerformance: {
    agentId: string;
    name: string;
    conversations: number;
    averageRating: number;
    responseTime: number;
  }[];
  hourlyVolume: { hour: number; count: number }[];
  languageDistribution: { language: string; count: number }[];
}

export interface AIResponse {
  message: string;
  confidence: number;
  suggestedActions: string[];
  relatedArticles: { title: string; url: string }[];
  escalationRecommended: boolean;
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  intent: string;
  entities: { type: string; value: string }[];
}

// In-memory database for demo purposes
class ChatDatabase {
  private conversations: Map<string, ChatConversation> = new Map();
  private messages: Map<string, ChatMessage> = new Map();
  private agents: Map<string, ChatAgent> = new Map();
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
    // Initialize sample agents
    const sampleAgents: ChatAgent[] = [
      {
        id: 'agent-1',
        userId: 'agent-user-1',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@naslaan.com',
        status: 'ONLINE',
        specialties: ['BOOKING', 'PAYMENT', 'GENERAL'],
        languages: ['en', 'fr', 'es'],
        averageResponseTime: 45, // seconds
        customerRating: 4.8,
        totalConversations: 1250,
        activeConversations: 3,
        maxConcurrentChats: 5,
        workingHours: {
          start: '09:00',
          end: '17:00',
          timezone: 'UTC',
          workingDays: [1, 2, 3, 4, 5]
        },
        lastActiveAt: new Date().toISOString(),
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'agent-2',
        userId: 'agent-user-2',
        name: 'Mike Chen',
        email: 'mike.chen@naslaan.com',
        status: 'ONLINE',
        specialties: ['TECHNICAL', 'COMPLAINT', 'ESCALATION'],
        languages: ['en', 'zh', 'ja'],
        averageResponseTime: 38,
        customerRating: 4.9,
        totalConversations: 980,
        activeConversations: 2,
        maxConcurrentChats: 4,
        workingHours: {
          start: '13:00',
          end: '21:00',
          timezone: 'UTC',
          workingDays: [1, 2, 3, 4, 5, 6]
        },
        lastActiveAt: new Date().toISOString(),
        createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    sampleAgents.forEach(agent => {
      this.agents.set(agent.id, agent);
    });

    // Initialize sample conversations
    const sampleConversations: ChatConversation[] = [
      {
        id: 'conv-1',
        userId: 'user-1',
        agentId: 'agent-1',
        type: 'SUPPORT',
        status: 'ACTIVE',
        subject: 'Issue with booking payment',
        category: 'PAYMENT',
        priority: 'HIGH',
        language: 'en',
        messageCount: 8,
        lastMessageAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        averageResponseTime: 42,
        aiAssistanceUsed: true,
        relatedBookingId: 'booking-1',
        tags: ['payment-failed', 'stripe', 'urgent'],
        metadata: {
          userDevice: 'Chrome/Desktop',
          userLocation: { lat: 40.7128, lng: -74.0060 },
          sessionId: 'sess-abc123'
        },
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
      },
      {
        id: 'conv-2',
        userId: 'user-1',
        agentId: 'agent-2',
        type: 'TECHNICAL',
        status: 'RESOLVED',
        subject: 'Car not showing in 3D viewer',
        category: 'TECHNICAL',
        priority: 'MEDIUM',
        language: 'en',
        messageCount: 12,
        lastMessageAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        averageResponseTime: 35,
        customerSatisfactionRating: 5,
        resolutionTime: 25 * 60, // 25 minutes
        aiAssistanceUsed: true,
        relatedCarId: 'car-3',
        tags: ['3d-viewer', 'technical', 'resolved'],
        metadata: {
          userDevice: 'Safari/Mobile',
          sessionId: 'sess-def456'
        },
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        closedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    sampleConversations.forEach(conversation => {
      this.conversations.set(conversation.id, conversation);
    });

    // Initialize sample messages
    const sampleMessages: ChatMessage[] = [
      {
        id: 'msg-1',
        conversationId: 'conv-1',
        senderId: 'user-1',
        senderType: 'USER',
        message: 'Hi, I\'m having trouble with my payment for booking #booking-1. The card was charged but the booking shows as pending.',
        messageType: 'TEXT',
        isRead: true,
        readAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        reactions: [],
        attachments: [],
        aiGenerated: false,
        sentiment: 'NEGATIVE',
        priority: 'HIGH',
        tags: ['payment-issue', 'booking-pending'],
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-2',
        conversationId: 'conv-1',
        senderId: 'ai-bot',
        senderType: 'AI_BOT',
        message: 'I understand your concern about the payment issue. Let me check the status of your booking and payment. This usually happens when there\'s a delay in payment processing.',
        messageType: 'TEXT',
        isRead: true,
        readAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        reactions: [
          {
            id: 'react-1',
            messageId: 'msg-2',
            userId: 'user-1',
            reaction: 'HELPFUL',
            createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
          }
        ],
        attachments: [],
        aiGenerated: true,
        confidence: 0.92,
        sentiment: 'NEUTRAL',
        priority: 'HIGH',
        tags: ['ai-response', 'payment-help'],
        createdAt: new Date(Date.now() - 115 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 115 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-3',
        conversationId: 'conv-1',
        senderId: 'agent-1',
        senderType: 'AGENT',
        message: 'Hello! I\'ve reviewed your booking and I can see the payment is processing. Let me escalate this to our payment team to resolve it immediately. You should receive confirmation within 15 minutes.',
        messageType: 'TEXT',
        isRead: true,
        readAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        reactions: [],
        attachments: [],
        aiGenerated: false,
        sentiment: 'POSITIVE',
        priority: 'HIGH',
        tags: ['agent-response', 'escalation', 'resolution'],
        createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString()
      }
    ];

    sampleMessages.forEach(message => {
      this.messages.set(message.id, message);
    });
  }

  // Conversation management
  async createConversation(conversationData: Omit<ChatConversation, 'id' | 'messageCount' | 'createdAt' | 'updatedAt'>): Promise<ChatConversation> {
    await this.ensureInitialized();
    const id = `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const conversation: ChatConversation = {
      ...conversationData,
      id,
      messageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.conversations.set(id, conversation);
    return conversation;
  }

  async getConversation(id: string): Promise<ChatConversation | null> {
    await this.ensureInitialized();
    return this.conversations.get(id) || null;
  }

  async getUserConversations(userId: string, filters?: {
    status?: string[];
    type?: string[];
    category?: string[];
    limit?: number;
    offset?: number;
  }): Promise<ChatConversation[]> {
    await this.ensureInitialized();
    let conversations = Array.from(this.conversations.values())
      .filter(c => c.userId === userId);

    if (filters) {
      if (filters.status) {
        conversations = conversations.filter(c => filters.status!.includes(c.status));
      }
      if (filters.type) {
        conversations = conversations.filter(c => filters.type!.includes(c.type));
      }
      if (filters.category) {
        conversations = conversations.filter(c => filters.category!.includes(c.category));
      }
    }

    // Sort by last message time
    conversations.sort((a, b) => 
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );

    // Apply pagination
    if (filters?.offset || filters?.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || conversations.length;
      conversations = conversations.slice(offset, offset + limit);
    }

    return conversations;
  }

  async updateConversation(id: string, updates: Partial<ChatConversation>): Promise<ChatConversation | null> {
    await this.ensureInitialized();
    const conversation = this.conversations.get(id);
    if (!conversation) return null;

    const updatedConversation = {
      ...conversation,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.conversations.set(id, updatedConversation);
    return updatedConversation;
  }

  // Message management
  async createMessage(messageData: Omit<ChatMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<ChatMessage> {
    await this.ensureInitialized();
    const id = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const message: ChatMessage = {
      ...messageData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.messages.set(id, message);

    // Update conversation
    const conversation = this.conversations.get(messageData.conversationId);
    if (conversation) {
      conversation.messageCount++;
      conversation.lastMessageAt = message.createdAt;
      conversation.updatedAt = message.createdAt;
      this.conversations.set(conversation.id, conversation);
    }

    return message;
  }

  async getConversationMessages(conversationId: string, limit: number = 50, offset: number = 0): Promise<ChatMessage[]> {
    await this.ensureInitialized();
    const messages = Array.from(this.messages.values())
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .slice(offset, offset + limit);

    return messages;
  }

  async updateMessage(id: string, updates: Partial<ChatMessage>): Promise<ChatMessage | null> {
    await this.ensureInitialized();
    const message = this.messages.get(id);
    if (!message) return null;

    const updatedMessage = {
      ...message,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.messages.set(id, updatedMessage);
    return updatedMessage;
  }

  // Agent management
  async getAvailableAgents(specialty?: string, language?: string): Promise<ChatAgent[]> {
    await this.ensureInitialized();
    let agents = Array.from(this.agents.values())
      .filter(a => a.status === 'ONLINE' && a.activeConversations < a.maxConcurrentChats);

    if (specialty) {
      agents = agents.filter(a => a.specialties.includes(specialty));
    }

    if (language) {
      agents = agents.filter(a => a.languages.includes(language));
    }

    // Sort by lowest active conversations and highest rating
    agents.sort((a, b) => {
      if (a.activeConversations !== b.activeConversations) {
        return a.activeConversations - b.activeConversations;
      }
      return b.customerRating - a.customerRating;
    });

    return agents;
  }

  async updateAgentStatus(agentId: string, status: ChatAgent['status']): Promise<boolean> {
    await this.ensureInitialized();
    const agent = this.agents.get(agentId);
    if (!agent) return false;

    agent.status = status;
    agent.lastActiveAt = new Date().toISOString();
    agent.updatedAt = new Date().toISOString();
    this.agents.set(agentId, agent);

    return true;
  }

  // AI Integration
  async processAIResponse(message: string, conversationContext: any): Promise<AIResponse> {
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simple AI simulation
    const isPaymentRelated = message.toLowerCase().includes('payment') || message.toLowerCase().includes('charge');
    const isBookingRelated = message.toLowerCase().includes('booking') || message.toLowerCase().includes('reservation');
    const isTechnicalIssue = message.toLowerCase().includes('error') || message.toLowerCase().includes('not working');

    let intent = 'GENERAL_INQUIRY';
    let suggestedActions: string[] = [];
    let escalationRecommended = false;

    if (isPaymentRelated) {
      intent = 'PAYMENT_ISSUE';
      suggestedActions = ['Check payment status', 'Verify card details', 'Contact payment team'];
      escalationRecommended = true;
    } else if (isBookingRelated) {
      intent = 'BOOKING_INQUIRY';
      suggestedActions = ['Check booking details', 'Verify availability', 'Update booking'];
    } else if (isTechnicalIssue) {
      intent = 'TECHNICAL_SUPPORT';
      suggestedActions = ['Clear browser cache', 'Try different browser', 'Check system status'];
      escalationRecommended = true;
    }

    const sentiment = message.toLowerCase().includes('problem') || message.toLowerCase().includes('issue') 
      ? 'NEGATIVE' : message.toLowerCase().includes('thank') || message.toLowerCase().includes('great')
      ? 'POSITIVE' : 'NEUTRAL';

    return {
      message: `I understand your ${intent.toLowerCase().replace('_', ' ')}. Let me help you with that.`,
      confidence: 0.85,
      suggestedActions,
      relatedArticles: [
        { title: 'Payment Troubleshooting Guide', url: '/help/payment-issues' },
        { title: 'Booking Management', url: '/help/booking-guide' }
      ],
      escalationRecommended,
      sentiment,
      intent,
      entities: [
        { type: 'INTENT', value: intent },
        { type: 'SENTIMENT', value: sentiment }
      ]
    };
  }

  // Analytics
  async getChatStats(agentId?: string, startDate?: string, endDate?: string): Promise<ChatStats> {
    await this.ensureInitialized();
    
    let conversations = Array.from(this.conversations.values());
    
    if (agentId) {
      conversations = conversations.filter(c => c.agentId === agentId);
    }

    if (startDate || endDate) {
      conversations = conversations.filter(c => {
        const createdAt = new Date(c.createdAt);
        if (startDate && createdAt < new Date(startDate)) return false;
        if (endDate && createdAt > new Date(endDate)) return false;
        return true;
      });
    }

    const totalConversations = conversations.length;
    const activeConversations = conversations.filter(c => c.status === 'ACTIVE').length;
    const resolvedConversations = conversations.filter(c => c.status === 'RESOLVED');
    
    const averageResponseTime = conversations.reduce((sum, c) => sum + c.averageResponseTime, 0) / totalConversations || 0;
    const customerSatisfactionAverage = resolvedConversations
      .filter(c => c.customerSatisfactionRating)
      .reduce((sum, c) => sum + (c.customerSatisfactionRating || 0), 0) / resolvedConversations.length || 0;
    
    const resolutionRate = (resolvedConversations.length / totalConversations) * 100;
    const averageResolutionTime = resolvedConversations
      .filter(c => c.resolutionTime)
      .reduce((sum, c) => sum + (c.resolutionTime || 0), 0) / resolvedConversations.length || 0;
    
    const aiAssistanceUsage = (conversations.filter(c => c.aiAssistanceUsed).length / totalConversations) * 100;

    // Category analysis
    const categoryCount = conversations.reduce((acc, c) => {
      acc[c.category] = (acc[c.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const topCategories = Object.entries(categoryCount)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // Agent performance (mock data)
    const agentPerformance = Array.from(this.agents.values()).map(agent => ({
      agentId: agent.id,
      name: agent.name,
      conversations: agent.totalConversations,
      averageRating: agent.customerRating,
      responseTime: agent.averageResponseTime
    }));

    // Hourly volume (mock data)
    const hourlyVolume = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      count: Math.floor(Math.random() * 20) + 1
    }));

    // Language distribution
    const languageCount = conversations.reduce((acc, c) => {
      acc[c.language] = (acc[c.language] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const languageDistribution = Object.entries(languageCount)
      .map(([language, count]) => ({ language, count }));

    return {
      totalConversations,
      activeConversations,
      averageResponseTime,
      customerSatisfactionAverage,
      resolutionRate,
      averageResolutionTime,
      aiAssistanceUsage,
      topCategories,
      agentPerformance,
      hourlyVolume,
      languageDistribution
    };
  }
}

// Export singleton instance
export const chatDb = new ChatDatabase();