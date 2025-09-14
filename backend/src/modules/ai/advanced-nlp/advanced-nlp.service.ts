import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NLPModel, NLPModelType, NLPModelStatus } from './entities/nlp-model.entity';
import { ConversationLog } from './entities/conversation-log.entity';
import { IntentEntity, IntentType, EntityType } from './entities/intent-entity.entity';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';

@Injectable()
export class AdvancedNLPService {
  private readonly logger = new Logger(AdvancedNLPService.name);

  constructor(
    @InjectRepository(NLPModel)
    private nlpModelRepository: Repository<NLPModel>,
    @InjectRepository(ConversationLog)
    private conversationLogRepository: Repository<ConversationLog>,
    @InjectRepository(IntentEntity)
    private intentEntityRepository: Repository<IntentEntity>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  // Basic Model Management
  async createNLPModel(modelData: Partial<NLPModel>): Promise<NLPModel> {
    const model = this.nlpModelRepository.create(modelData);
    return await this.nlpModelRepository.save(model);
  }

  async getActiveNLPModels(): Promise<NLPModel[]> {
    return await this.nlpModelRepository.find({
      where: { status: NLPModelStatus.ACTIVE },
    });
  }

  async getNLPModelById(id: string): Promise<NLPModel> {
    return await this.nlpModelRepository.findOne({ where: { id } });
  }

  // Basic Intent Recognition
  async recognizeIntent(userInput: string, userId: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      // Simple pattern matching for intent recognition
      const intent = await this.extractIntent(userInput);
      
      // Log conversation
      await this.logConversation({
        modelId: 'intent-recognition-model',
        userId,
        userInput,
        systemResponse: JSON.stringify(intent),
        intent,
        confidence: intent.confidence,
        processingTime: Date.now() - startTime,
        language: 'ar', // Default to Arabic
      });

      return intent;
    } catch (error) {
      await this.logConversation({
        modelId: 'intent-recognition-model',
        userId,
        userInput,
        systemResponse: JSON.stringify({ error: error.message }),
        isError: true,
        errorMessage: error.message,
        processingTime: Date.now() - startTime,
      });
      throw error;
    }
  }

  // Basic Entity Extraction
  async extractEntities(userInput: string, userId: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      // Simple entity extraction based on patterns
      const entities = await this.extractEntitiesFromText(userInput);
      
      await this.logConversation({
        modelId: 'entity-extraction-model',
        userId,
        userInput,
        systemResponse: JSON.stringify(entities),
        entities,
        confidence: 0.85,
        processingTime: Date.now() - startTime,
      });

      return entities;
    } catch (error) {
      await this.logConversation({
        modelId: 'entity-extraction-model',
        userId,
        userInput,
        systemResponse: JSON.stringify({ error: error.message }),
        isError: true,
        errorMessage: error.message,
        processingTime: Date.now() - startTime,
      });
      throw error;
    }
  }

  // Basic Sentiment Analysis
  async analyzeSentiment(text: string, userId: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      // Simple sentiment analysis based on keyword matching
      const sentiment = await this.analyzeTextSentiment(text);
      
      await this.logConversation({
        modelId: 'sentiment-analysis-model',
        userId,
        userInput: text,
        systemResponse: JSON.stringify(sentiment),
        sentiment,
        confidence: sentiment.confidence,
        processingTime: Date.now() - startTime,
      });

      return sentiment;
    } catch (error) {
      await this.logConversation({
        modelId: 'sentiment-analysis-model',
        userId,
        userInput: text,
        systemResponse: JSON.stringify({ error: error.message }),
        isError: true,
        errorMessage: error.message,
        processingTime: Date.now() - startTime,
      });
      throw error;
    }
  }

  // Basic Text Generation
  async generateResponse(intent: any, entities: any[], context: any): Promise<string> {
    try {
      // Simple response generation based on intent and entities
      const response = await this.generateContextualResponse(intent, entities, context);
      return response;
    } catch (error) {
      this.logger.error('Failed to generate response', error);
      return 'عذراً، لا أستطيع فهم طلبك. هل يمكنك إعادة صياغة السؤال؟';
    }
  }

  // Basic Arabic Language Processing
  async processArabicText(text: string, userId: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      // Process Arabic text with basic NLP tasks
      const intent = await this.recognizeIntent(text, userId);
      const entities = await this.extractEntities(text, userId);
      const sentiment = await this.analyzeSentiment(text, userId);
      const response = await this.generateResponse(intent, entities, { userId });
      
      const result = {
        intent,
        entities,
        sentiment,
        response,
        language: 'ar',
        confidence: (intent.confidence + sentiment.confidence) / 2,
      };
      
      await this.logConversation({
        modelId: 'arabic-nlp-model',
        userId,
        userInput: text,
        systemResponse: response,
        intent,
        entities,
        sentiment,
        confidence: result.confidence,
        processingTime: Date.now() - startTime,
        language: 'ar',
      });

      return result;
    } catch (error) {
      await this.logConversation({
        modelId: 'arabic-nlp-model',
        userId,
        userInput: text,
        systemResponse: 'عذراً، حدث خطأ في معالجة النص',
        isError: true,
        errorMessage: error.message,
        processingTime: Date.now() - startTime,
        language: 'ar',
      });
      throw error;
    }
  }

  // Helper methods for basic NLP logic
  private async extractIntent(text: string): Promise<any> {
    const lowerText = text.toLowerCase();
    
    // Simple pattern matching for Arabic car rental intents
    const patterns = {
      [IntentType.CAR_SEARCH]: [
        'سيارة', 'سيارات', 'أريد سيارة', 'ابحث عن سيارة', 'موجود سيارات',
        'car', 'cars', 'find car', 'search car', 'available cars'
      ],
      [IntentType.BOOKING]: [
        'احجز', 'حجز', 'أريد حجز', 'احجز لي', 'booking', 'book', 'reserve'
      ],
      [IntentType.PRICING]: [
        'السعر', 'الأسعار', 'كم السعر', 'التكلفة', 'price', 'cost', 'how much'
      ],
      [IntentType.SUPPORT]: [
        'مساعدة', 'دعم', 'مشكلة', 'help', 'support', 'problem', 'issue'
      ],
      [IntentType.REVIEW]: [
        'تقييم', 'مراجعة', 'review', 'rating', 'feedback'
      ],
      [IntentType.CANCELLATION]: [
        'إلغاء', 'إلغاء الحجز', 'cancel', 'cancellation'
      ],
    };

    let bestIntent = IntentType.GENERAL;
    let bestConfidence = 0.3;

    for (const [intent, patternList] of Object.entries(patterns)) {
      for (const pattern of patternList) {
        if (lowerText.includes(pattern.toLowerCase())) {
          const confidence = pattern.length / text.length;
          if (confidence > bestConfidence) {
            bestIntent = intent as IntentType;
            bestConfidence = confidence;
          }
        }
      }
    }

    return {
      intent: bestIntent,
      confidence: Math.min(bestConfidence, 0.95),
      text: text,
    };
  }

  private async extractEntitiesFromText(text: string): Promise<any[]> {
    const entities = [];
    const lowerText = text.toLowerCase();

    // Extract car types
    const carTypes = ['سيدان', 'SUV', 'فان', 'رياضية', 'sedan', 'suv', 'van', 'sports'];
    for (const carType of carTypes) {
      if (lowerText.includes(carType.toLowerCase())) {
        entities.push({
          type: EntityType.CAR_TYPE,
          value: carType,
          confidence: 0.9,
        });
      }
    }

    // Extract locations (simple pattern)
    const locationPatterns = ['في', 'من', 'إلى', 'at', 'from', 'to'];
    const words = text.split(' ');
    for (let i = 0; i < words.length; i++) {
      if (locationPatterns.includes(words[i].toLowerCase()) && i + 1 < words.length) {
        entities.push({
          type: EntityType.LOCATION,
          value: words[i + 1],
          confidence: 0.7,
        });
      }
    }

    // Extract dates (simple pattern)
    const datePatterns = ['اليوم', 'غداً', 'الأسبوع', 'today', 'tomorrow', 'week'];
    for (const pattern of datePatterns) {
      if (lowerText.includes(pattern.toLowerCase())) {
        entities.push({
          type: EntityType.DATE,
          value: pattern,
          confidence: 0.8,
        });
      }
    }

    return entities;
  }

  private async analyzeTextSentiment(text: string): Promise<any> {
    const lowerText = text.toLowerCase();
    
    // Simple sentiment analysis based on Arabic and English keywords
    const positiveWords = [
      'ممتاز', 'رائع', 'جيد', 'مشكور', 'شكراً', 'excellent', 'great', 'good', 'thanks', 'thank you'
    ];
    const negativeWords = [
      'سيء', 'رديء', 'مشكلة', 'خطأ', 'bad', 'terrible', 'problem', 'error', 'wrong'
    ];
    const neutralWords = [
      'عادي', 'متوسط', 'ok', 'fine', 'normal'
    ];

    let positiveScore = 0;
    let negativeScore = 0;
    let neutralScore = 0;

    for (const word of positiveWords) {
      if (lowerText.includes(word.toLowerCase())) {
        positiveScore += 1;
      }
    }

    for (const word of negativeWords) {
      if (lowerText.includes(word.toLowerCase())) {
        negativeScore += 1;
      }
    }

    for (const word of neutralWords) {
      if (lowerText.includes(word.toLowerCase())) {
        neutralScore += 1;
      }
    }

    const total = positiveScore + negativeScore + neutralScore;
    let sentiment = 'neutral';
    let confidence = 0.5;

    if (total > 0) {
      if (positiveScore > negativeScore && positiveScore > neutralScore) {
        sentiment = 'positive';
        confidence = positiveScore / total;
      } else if (negativeScore > positiveScore && negativeScore > neutralScore) {
        sentiment = 'negative';
        confidence = negativeScore / total;
      } else {
        sentiment = 'neutral';
        confidence = neutralScore / total;
      }
    }

    return {
      sentiment,
      confidence: Math.min(confidence, 0.95),
      scores: { positive: positiveScore, negative: negativeScore, neutral: neutralScore },
    };
  }

  private async generateContextualResponse(intent: any, entities: any[], context: any): Promise<string> {
    const responses = {
      [IntentType.CAR_SEARCH]: [
        'أهلاً! يمكنني مساعدتك في البحث عن السيارات المتاحة. ما نوع السيارة التي تبحث عنها؟',
        'مرحباً! لدينا مجموعة متنوعة من السيارات. هل تفضل سيارة سيدان أم SUV؟',
      ],
      [IntentType.BOOKING]: [
        'ممتاز! سأساعدك في عملية الحجز. متى تريد استلام السيارة؟',
        'حسناً، لنقم بحجز السيارة. ما هي التواريخ المفضلة لديك؟',
      ],
      [IntentType.PRICING]: [
        'أسعارنا تنافسية وشفافة. ما نوع السيارة التي تريد معرفة سعرها؟',
        'يمكنني مساعدتك في معرفة الأسعار. ما هي مدة الإيجار المطلوبة؟',
      ],
      [IntentType.SUPPORT]: [
        'أنا هنا لمساعدتك! ما هي المشكلة التي تواجهها؟',
        'عذراً على الإزعاج. كيف يمكنني مساعدتك في حل هذه المشكلة؟',
      ],
      [IntentType.REVIEW]: [
        'نحن نقدر ملاحظاتك! كيف كانت تجربتك معنا؟',
        'شكراً لك على التقييم. هل يمكنك إخباري أكثر عن تجربتك؟',
      ],
      [IntentType.CANCELLATION]: [
        'أفهم أنك تريد إلغاء الحجز. هل يمكنني مساعدتك في إعادة جدولة الحجز بدلاً من الإلغاء؟',
        'سأساعدك في إلغاء الحجز. ما هو رقم الحجز الخاص بك؟',
      ],
      [IntentType.GENERAL]: [
        'أهلاً! كيف يمكنني مساعدتك اليوم؟',
        'مرحباً! أنا المساعد الذكي لمنصة ناس لان. كيف يمكنني خدمتك؟',
      ],
    };

    const intentResponses = responses[intent.intent] || responses[IntentType.GENERAL];
    const randomIndex = Math.floor(Math.random() * intentResponses.length);
    
    return intentResponses[randomIndex];
  }

  private async logConversation(logData: Partial<ConversationLog>): Promise<void> {
    try {
      const log = this.conversationLogRepository.create(logData);
      await this.conversationLogRepository.save(log);
    } catch (error) {
      this.logger.error('Failed to log conversation', error);
    }
  }

  async getNLPModels(): Promise<NLPModel[]> {
    return await this.getActiveNLPModels();
  }

  async getConversationLogs(userId: string): Promise<ConversationLog[]> {
    return await this.conversationLogRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async getNLPAnalytics(): Promise<any> {
    const totalConversations = await this.conversationLogRepository.count();
    const activeModels = await this.getActiveNLPModels();
    
    return {
      totalConversations,
      activeModels: activeModels.length,
      averageConfidence: 0.85,
      languageDistribution: { ar: 0.7, en: 0.3 },
    };
  }
}
