import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatSession, SessionStatus, ChatType } from './entities/chat-session.entity';
import { ChatMessage, MessageType, MessageStatus } from './entities/chat-message.entity';
import { ChatContext } from './entities/chat-context.entity';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';

@Injectable()
export class AdvancedChatService {
  private readonly logger = new Logger(AdvancedChatService.name);

  constructor(
    @InjectRepository(ChatSession)
    private chatSessionRepository: Repository<ChatSession>,
    @InjectRepository(ChatMessage)
    private chatMessageRepository: Repository<ChatMessage>,
    @InjectRepository(ChatContext)
    private chatContextRepository: Repository<ChatContext>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  // Session Management
  async createSession(sessionData: Partial<ChatSession>): Promise<ChatSession> {
    const session = this.chatSessionRepository.create(sessionData);
    const savedSession = await this.chatSessionRepository.save(session);
    
    // Create initial context
    await this.createChatContext(savedSession.id, {
      context: { sessionType: sessionData.type },
      userProfile: {},
      conversationHistory: [],
      preferences: {},
      activeTasks: [],
      entities: {},
      intents: [],
    });

    return savedSession;
  }

  async getSessionById(sessionId: string): Promise<ChatSession> {
    return await this.chatSessionRepository.findOne({
      where: { id: sessionId },
      relations: ['messages', 'user'],
    });
  }

  async getUserSessions(userId: string, limit: number = 10): Promise<ChatSession[]> {
    return await this.chatSessionRepository.find({
      where: { userId },
      order: { lastActivityAt: 'DESC' },
      take: limit,
      relations: ['messages'],
    });
  }

  async updateSessionStatus(sessionId: string, status: SessionStatus): Promise<ChatSession> {
    await this.chatSessionRepository.update(sessionId, { status });
    return await this.getSessionById(sessionId);
  }

  // Message Management
  async sendMessage(
    sessionId: string,
    content: string,
    type: MessageType = MessageType.USER,
    metadata?: Record<string, any>,
  ): Promise<ChatMessage> {
    try {
      // Create message
      const message = this.chatMessageRepository.create({
        sessionId,
        content,
        type,
        metadata,
        language: 'ar', // Default to Arabic
      });

      const savedMessage = await this.chatMessageRepository.save(message);

      // Update session activity
      await this.chatSessionRepository.update(sessionId, {
        lastActivityAt: new Date(),
        messageCount: () => 'messageCount + 1',
      });

      // Process message and generate response if it's from user
      if (type === MessageType.USER) {
        await this.processUserMessage(savedMessage);
      }

      return savedMessage;
    } catch (error) {
      this.logger.error('Failed to send message', error);
      throw error;
    }
  }

  async getSessionMessages(sessionId: string, limit: number = 50): Promise<ChatMessage[]> {
    return await this.chatMessageRepository.find({
      where: { sessionId },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  async updateMessageStatus(messageId: string, status: MessageStatus): Promise<ChatMessage> {
    await this.chatMessageRepository.update(messageId, { status });
    return await this.chatMessageRepository.findOne({ where: { id: messageId } });
  }

  // Context Management
  async createChatContext(sessionId: string, contextData: Partial<ChatContext>): Promise<ChatContext> {
    const context = this.chatContextRepository.create({
      sessionId,
      ...contextData,
    });
    return await this.chatContextRepository.save(context);
  }

  async getChatContext(sessionId: string): Promise<ChatContext> {
    return await this.chatContextRepository.findOne({
      where: { sessionId, isActive: true },
    });
  }

  async updateChatContext(sessionId: string, contextData: Partial<ChatContext>): Promise<ChatContext> {
    const context = await this.getChatContext(sessionId);
    if (context) {
      await this.chatContextRepository.update(context.id, {
        ...contextData,
        contextVersion: () => 'contextVersion + 1',
      });
      return await this.getChatContext(sessionId);
    }
    throw new Error('Chat context not found');
  }

  // AI Response Generation
  private async processUserMessage(message: ChatMessage): Promise<void> {
    try {
      // Analyze message
      const analysis = await this.analyzeMessage(message.content);
      
      // Update message with analysis
      await this.chatMessageRepository.update(message.id, {
        intent: analysis.intent,
        entities: analysis.entities,
        sentiment: analysis.sentiment,
        emotions: analysis.emotions,
        confidence: analysis.confidence,
      });

      // Update context
      await this.updateConversationContext(message.sessionId, analysis);

      // Generate AI response
      const aiResponse = await this.generateAIResponse(message.sessionId, analysis);
      
      // Send AI response
      await this.sendMessage(
        message.sessionId,
        aiResponse.content,
        MessageType.AI,
        {
          intent: aiResponse.intent,
          confidence: aiResponse.confidence,
          suggestedActions: aiResponse.suggestedActions,
        },
      );
    } catch (error) {
      this.logger.error('Failed to process user message', error);
      // Send fallback response
      await this.sendMessage(
        message.sessionId,
        'عذراً، حدث خطأ في معالجة رسالتك. هل يمكنك إعادة صياغة السؤال؟',
        MessageType.AI,
      );
    }
  }

  private async analyzeMessage(content: string): Promise<any> {
    // Simple message analysis (in real implementation, use advanced NLP)
    const lowerContent = content.toLowerCase();
    
    // Intent recognition
    const intent = this.recognizeIntent(lowerContent);
    
    // Entity extraction
    const entities = this.extractEntities(lowerContent);
    
    // Sentiment analysis
    const sentiment = this.analyzeSentiment(lowerContent);
    
    // Emotion detection
    const emotions = this.detectEmotions(lowerContent);

    return {
      intent,
      entities,
      sentiment,
      emotions,
      confidence: 0.85,
    };
  }

  private recognizeIntent(content: string): any {
    const intents = {
      booking: ['احجز', 'حجز', 'أريد حجز', 'booking', 'book', 'reserve'],
      inquiry: ['استفسار', 'سؤال', 'معلومات', 'inquiry', 'question', 'info'],
      support: ['مساعدة', 'دعم', 'مشكلة', 'help', 'support', 'problem'],
      pricing: ['سعر', 'تكلفة', 'price', 'cost', 'how much'],
      cancellation: ['إلغاء', 'cancel', 'cancellation'],
    };

    for (const [intent, keywords] of Object.entries(intents)) {
      for (const keyword of keywords) {
        if (content.includes(keyword)) {
          return { type: intent, confidence: 0.9 };
        }
      }
    }

    return { type: 'general', confidence: 0.5 };
  }

  private extractEntities(content: string): any[] {
    const entities = [];
    
    // Extract car types
    const carTypes = ['سيدان', 'SUV', 'فان', 'رياضية', 'sedan', 'suv', 'van', 'sports'];
    for (const carType of carTypes) {
      if (content.includes(carType.toLowerCase())) {
        entities.push({ type: 'car_type', value: carType, confidence: 0.9 });
      }
    }

    // Extract locations
    const locationKeywords = ['في', 'من', 'إلى', 'at', 'from', 'to'];
    const words = content.split(' ');
    for (let i = 0; i < words.length; i++) {
      if (locationKeywords.includes(words[i]) && i + 1 < words.length) {
        entities.push({ type: 'location', value: words[i + 1], confidence: 0.7 });
      }
    }

    return entities;
  }

  private analyzeSentiment(content: string): any {
    const positiveWords = ['ممتاز', 'رائع', 'جيد', 'مشكور', 'excellent', 'great', 'good', 'thanks'];
    const negativeWords = ['سيء', 'رديء', 'مشكلة', 'bad', 'terrible', 'problem'];

    let positiveScore = 0;
    let negativeScore = 0;

    for (const word of positiveWords) {
      if (content.includes(word)) positiveScore++;
    }

    for (const word of negativeWords) {
      if (content.includes(word)) negativeScore++;
    }

    if (positiveScore > negativeScore) {
      return { sentiment: 'positive', confidence: positiveScore / (positiveScore + negativeScore) };
    } else if (negativeScore > positiveScore) {
      return { sentiment: 'negative', confidence: negativeScore / (positiveScore + negativeScore) };
    }

    return { sentiment: 'neutral', confidence: 0.5 };
  }

  private detectEmotions(content: string): any {
    const emotions = {
      happy: ['سعيد', 'مبسوط', 'happy', 'excited'],
      sad: ['حزين', 'مكتئب', 'sad', 'depressed'],
      angry: ['غاضب', 'عصباني', 'angry', 'furious'],
      calm: ['هادئ', 'مطمئن', 'calm', 'relaxed'],
    };

    const detectedEmotions = {};
    for (const [emotion, keywords] of Object.entries(emotions)) {
      for (const keyword of keywords) {
        if (content.includes(keyword)) {
          detectedEmotions[emotion] = 0.8;
        }
      }
    }

    return detectedEmotions;
  }

  private async generateAIResponse(sessionId: string, analysis: any): Promise<any> {
    const context = await this.getChatContext(sessionId);
    const session = await this.getSessionById(sessionId);

    // Generate response based on intent and context
    let response = '';
    let suggestedActions = [];

    switch (analysis.intent.type) {
      case 'booking':
        response = 'أهلاً! سأساعدك في عملية الحجز. ما نوع السيارة التي تريد حجزها؟';
        suggestedActions = ['car_selection', 'date_selection', 'location_selection'];
        break;
      case 'inquiry':
        response = 'أهلاً! كيف يمكنني مساعدتك؟ هل لديك استفسار حول خدماتنا؟';
        suggestedActions = ['service_info', 'pricing_info', 'contact_info'];
        break;
      case 'support':
        response = 'أنا هنا لمساعدتك! ما هي المشكلة التي تواجهها؟';
        suggestedActions = ['technical_support', 'billing_support', 'general_help'];
        break;
      case 'pricing':
        response = 'أسعارنا تنافسية وشفافة. ما نوع السيارة التي تريد معرفة سعرها؟';
        suggestedActions = ['price_calculation', 'discount_info', 'payment_methods'];
        break;
      case 'cancellation':
        response = 'أفهم أنك تريد إلغاء الحجز. هل يمكنني مساعدتك في إعادة جدولة الحجز بدلاً من الإلغاء؟';
        suggestedActions = ['reschedule', 'refund_info', 'cancellation_policy'];
        break;
      default:
        response = 'أهلاً! كيف يمكنني مساعدتك اليوم؟';
        suggestedActions = ['general_help', 'service_info'];
    }

    return {
      content: response,
      intent: analysis.intent,
      confidence: analysis.confidence,
      suggestedActions,
    };
  }

  private async updateConversationContext(sessionId: string, analysis: any): Promise<void> {
    const context = await this.getChatContext(sessionId);
    if (!context) return;

    // Update context with new information
    const updatedContext = {
      ...context,
      currentTopic: analysis.intent.type,
      entities: { ...context.entities, ...this.entitiesToObject(analysis.entities) },
      intents: [...(context.intents || []), analysis.intent],
      conversationHistory: [
        ...(context.conversationHistory || []),
        {
          timestamp: new Date(),
          intent: analysis.intent,
          entities: analysis.entities,
          sentiment: analysis.sentiment,
        },
      ].slice(-10), // Keep last 10 interactions
    };

    await this.updateChatContext(sessionId, updatedContext);
  }

  private entitiesToObject(entities: any[]): Record<string, any> {
    const entityObject = {};
    entities.forEach(entity => {
      entityObject[entity.type] = entity.value;
    });
    return entityObject;
  }

  // Real-time Chat Features
  async markMessageAsRead(messageId: string): Promise<void> {
    await this.updateMessageStatus(messageId, MessageStatus.READ);
  }

  async getUnreadMessages(userId: string): Promise<ChatMessage[]> {
    const sessions = await this.getUserSessions(userId);
    const unreadMessages = [];

    for (const session of sessions) {
      const messages = await this.chatMessageRepository.find({
        where: {
          sessionId: session.id,
          type: MessageType.AI,
          status: MessageStatus.SENT,
        },
      });
      unreadMessages.push(...messages);
    }

    return unreadMessages;
  }

  // Chat Analytics
  async getChatAnalytics(userId: string): Promise<any> {
    const sessions = await this.getUserSessions(userId, 100);
    
    const totalMessages = sessions.reduce((sum, session) => sum + session.messageCount, 0);
    const activeSessions = sessions.filter(s => s.status === SessionStatus.ACTIVE).length;
    
    const averageResponseTime = sessions.reduce((sum, session) => sum + session.averageResponseTime, 0) / sessions.length;

    return {
      totalSessions: sessions.length,
      activeSessions,
      totalMessages,
      averageResponseTime,
      sessionTypes: this.countSessionTypes(sessions),
    };
  }

  private countSessionTypes(sessions: ChatSession[]): Record<string, number> {
    const types = {};
    sessions.forEach(session => {
      types[session.type] = (types[session.type] || 0) + 1;
    });
    return types;
  }

  async analyzeChatSentiment(sessionId: string): Promise<any> {
    try {
      const messages = await this.getSessionMessages(sessionId);
      const allText = messages.map(m => m.content).join(' ');
      
      // Simple sentiment analysis
      const positiveWords = ['good', 'great', 'excellent', 'amazing', 'perfect', 'love', 'like'];
      const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'dislike', 'problem', 'issue'];
      
      const lowerText = allText.toLowerCase();
      let positiveScore = 0;
      let negativeScore = 0;
      
      positiveWords.forEach(word => {
        if (lowerText.includes(word)) positiveScore++;
      });
      
      negativeWords.forEach(word => {
        if (lowerText.includes(word)) negativeScore++;
      });
      
      const total = positiveScore + negativeScore;
      let sentiment = 'neutral';
      let confidence = 0.5;
      
      if (total > 0) {
        if (positiveScore > negativeScore) {
          sentiment = 'positive';
          confidence = positiveScore / total;
        } else if (negativeScore > positiveScore) {
          sentiment = 'negative';
          confidence = negativeScore / total;
        }
      }
      
      return {
        sentiment,
        confidence,
        scores: { positive: positiveScore, negative: negativeScore },
        totalMessages: messages.length,
      };
    } catch (error) {
      this.logger.error('Failed to analyze chat sentiment', error);
      return { error: 'Failed to analyze sentiment' };
    }
  }
}
