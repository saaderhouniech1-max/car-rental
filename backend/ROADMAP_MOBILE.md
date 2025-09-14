# 📱 **خارطة طريق التطبيق الموبايل الذكي**

## 🎯 **المرحلة الأولى: تطوير التطبيق الأساسي**

### **1.1 هيكل التطبيق (React Native + TypeScript)**
```typescript
// App.tsx - الملف الرئيسي للتطبيق
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider } from 'react-redux';
import { store } from './src/store';
import { ThemeProvider } from './src/theme';

const Stack = createStackNavigator();

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Splash">
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Auth" component={AuthNavigator} />
            <Stack.Screen name="Main" component={MainNavigator} />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </Provider>
  );
};

export default App;
```

### **1.2 نظام التنقل الذكي**
```typescript
// src/navigation/MainNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MainNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;
          
          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Search':
              iconName = focused ? 'search' : 'search-outline';
              break;
            case 'Bookings':
              iconName = focused ? 'book' : 'book-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'help';
          }
          
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Search" component={SearchStack} />
      <Tab.Screen name="Bookings" component={BookingsStack} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
};
```

### **1.3 إدارة الحالة الذكية (Redux Toolkit)**
```typescript
// src/store/slices/carSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { CarAPI } from '../../services/api';

export const fetchCars = createAsyncThunk(
  'cars/fetchCars',
  async (filters: CarFilters) => {
    const response = await CarAPI.getCars(filters);
    return response.data;
  }
);

export const fetchCarDetails = createAsyncThunk(
  'cars/fetchCarDetails',
  async (carId: string) => {
    const response = await CarAPI.getCarDetails(carId);
    return response.data;
  }
);

const carSlice = createSlice({
  name: 'cars',
  initialState: {
    cars: [],
    selectedCar: null,
    loading: false,
    error: null,
    filters: {},
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCars.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCars.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload;
      })
      .addCase(fetchCars.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { setFilters, clearFilters } = carSlice.actions;
export default carSlice.reducer;
```

## 🎯 **المرحلة الثانية: ميزات الذكاء الاصطناعي**

### **2.1 المساعد الذكي المدمج**
```typescript
// src/components/AIAssistant/AIAssistant.tsx
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage, receiveMessage } from '../../store/slices/aiSlice';
import { AIAssistantAPI } from '../../services/api';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  type: 'text' | 'recommendation' | 'booking' | 'help';
  data?: any;
}

const AIAssistant: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const dispatch = useDispatch();
  const messages = useSelector((state: RootState) => state.ai.messages);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date(),
      type: 'text',
    };

    dispatch(sendMessage(userMessage));
    setInputText('');
    setIsTyping(true);

    try {
      const response = await AIAssistantAPI.sendMessage({
        text: inputText,
        userId: 'current-user-id',
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.text,
        isUser: false,
        timestamp: new Date(),
        type: response.type,
        data: response.data,
      };

      dispatch(receiveMessage(aiMessage));
    } catch (error) {
      console.error('AI Assistant Error:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageContainer,
      item.isUser ? styles.userMessage : styles.aiMessage
    ]}>
      <Text style={styles.messageText}>{item.text}</Text>
      {item.type === 'recommendation' && item.data?.cars && (
        <CarRecommendationList cars={item.data.cars} />
      )}
      {item.type === 'booking' && (
        <BookingSuggestion data={item.data} />
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />
      
      {isTyping && (
        <View style={styles.typingIndicator}>
          <Text style={styles.typingText}>المساعد يكتب...</Text>
        </View>
      )}
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="اكتب رسالتك هنا..."
          multiline
        />
        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSendMessage}
        >
          <Text style={styles.sendButtonText}>إرسال</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};
```

### **2.2 نظام التوصيات الذكي**
```typescript
// src/components/SmartRecommendations/SmartRecommendations.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRecommendations } from '../../store/slices/recommendationsSlice';
import { CarCard } from '../CarCard/CarCard';

interface Recommendation {
  car: Car;
  score: number;
  reasons: string[];
  matchPercentage: number;
}

const SmartRecommendations: React.FC = () => {
  const dispatch = useDispatch();
  const userPreferences = useSelector((state: RootState) => state.user.preferences);
  const recommendations = useSelector((state: RootState) => state.recommendations.items);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    if (userPreferences) {
      dispatch(fetchRecommendations(userPreferences));
    }
  }, [userPreferences, dispatch]);

  const categories = [
    { id: 'all', name: 'الكل' },
    { id: 'luxury', name: 'فاخرة' },
    { id: 'economy', name: 'اقتصادية' },
    { id: 'suv', name: 'SUV' },
    { id: 'family', name: 'عائلية' },
  ];

  const filteredRecommendations = selectedCategory === 'all'
    ? recommendations
    : recommendations.filter(rec => rec.car.category === selectedCategory);

  const renderRecommendationCard = (recommendation: Recommendation) => (
    <View key={recommendation.car.id} style={styles.recommendationCard}>
      <CarCard car={recommendation.car} />
      <View style={styles.recommendationInfo}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>
            {recommendation.matchPercentage}% تطابق
          </Text>
          <View style={styles.scoreBar}>
            <View
              style={[
                styles.scoreFill,
                { width: `${recommendation.matchPercentage}%` }
              ]}
            />
          </View>
        </View>
        <View style={styles.reasonsContainer}>
          {recommendation.reasons.map((reason, index) => (
            <Text key={index} style={styles.reasonText}>
              ✓ {reason}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>توصيات مخصصة لك</Text>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
      >
        {categories.map(category => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategory === category.id && styles.selectedCategory
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text style={[
              styles.categoryText,
              selectedCategory === category.id && styles.selectedCategoryText
            ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      <ScrollView style={styles.recommendationsList}>
        {filteredRecommendations.map(renderRecommendationCard)}
      </ScrollView>
    </View>
  );
};
```

## 🎯 **المرحلة الثالثة: ميزات متقدمة**

### **3.1 نظام التنبيهات الذكية**
```typescript
// src/services/NotificationService.ts
import PushNotification from 'react-native-push-notification';
import { Platform } from 'react-native';
import { store } from '../store';
import { addNotification } from '../store/slices/notificationSlice';

class NotificationService {
  constructor() {
    this.configurePushNotifications();
  }

  configurePushNotifications() {
    PushNotification.configure({
      onRegister: function (token) {
        console.log('TOKEN:', token);
        // إرسال التوكن للخادم
        this.sendTokenToServer(token);
      },
      
      onNotification: function (notification) {
        console.log('NOTIFICATION:', notification);
        
        // إضافة الإشعار للـ Redux store
        store.dispatch(addNotification({
          id: notification.id,
          title: notification.title,
          message: notification.message,
          data: notification.data,
          timestamp: new Date(),
          read: false,
        }));
      },
      
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      
      popInitialNotification: true,
      requestPermissions: Platform.OS === 'ios',
    });
  }

  scheduleBookingReminder(booking: Booking) {
    const reminderTime = new Date(booking.startDate);
    reminderTime.setHours(reminderTime.getHours() - 2); // تذكير قبل ساعتين

    PushNotification.localNotificationSchedule({
      id: `booking-${booking.id}`,
      title: 'تذكير بالحجز',
      message: `حجزك للسيارة ${booking.car.brand} ${booking.car.model} يبدأ خلال ساعتين`,
      date: reminderTime,
      allowWhileIdle: true,
      data: { bookingId: booking.id, type: 'booking_reminder' },
    });
  }

  scheduleMaintenanceReminder(car: Car, maintenanceDate: Date) {
    PushNotification.localNotificationSchedule({
      id: `maintenance-${car.id}`,
      title: 'تذكير بالصيانة',
      message: `السيارة ${car.brand} ${car.model} تحتاج صيانة`,
      date: maintenanceDate,
      allowWhileIdle: true,
      data: { carId: car.id, type: 'maintenance_reminder' },
    });
  }

  sendPromotionalNotification(promotion: Promotion) {
    PushNotification.localNotification({
      id: `promotion-${promotion.id}`,
      title: 'عرض خاص!',
      message: promotion.message,
      data: { promotionId: promotion.id, type: 'promotion' },
    });
  }
}

export default new NotificationService();
```

### **3.2 نظام المدفوعات المتقدم**
```typescript
// src/services/PaymentService.ts
import { Alert } from 'react-native';
import { PaymentAPI } from '../api';

interface PaymentMethod {
  id: string;
  type: 'card' | 'wallet' | 'bank_transfer';
  name: string;
  last4?: string;
  brand?: string;
}

interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed';
  payment_method: PaymentMethod;
}

class PaymentService {
  async processPayment(
    amount: number,
    currency: string,
    paymentMethodId: string,
    bookingId: string
  ): Promise<PaymentIntent> {
    try {
      const response = await PaymentAPI.createPayment({
        amount,
        currency,
        payment_method_id: paymentMethodId,
        booking_id: bookingId,
      });

      return response.data;
    } catch (error) {
      Alert.alert('خطأ في الدفع', 'حدث خطأ أثناء معالجة الدفع. يرجى المحاولة مرة أخرى.');
      throw error;
    }
  }

  async savePaymentMethod(paymentMethod: PaymentMethod): Promise<void> {
    try {
      await PaymentAPI.savePaymentMethod(paymentMethod);
    } catch (error) {
      console.error('Error saving payment method:', error);
      throw error;
    }
  }

  async getPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      const response = await PaymentAPI.getPaymentMethods();
      return response.data;
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      return [];
    }
  }

  async refundPayment(paymentId: string, amount?: number): Promise<void> {
    try {
      await PaymentAPI.refundPayment(paymentId, amount);
      Alert.alert('نجح الاسترداد', 'تم استرداد المبلغ بنجاح');
    } catch (error) {
      Alert.alert('خطأ في الاسترداد', 'حدث خطأ أثناء استرداد المبلغ');
      throw error;
    }
  }
}

export default new PaymentService();
```

## 🎯 **المرحلة الرابعة: ميزات ذكية متقدمة**

### **4.1 نظام التتبع الذكي**
```typescript
// src/services/LocationService.ts
import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';

interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

interface CarLocation {
  carId: string;
  location: Location;
  status: 'available' | 'in_use' | 'maintenance';
  estimatedReturnTime?: Date;
}

class LocationService {
  private watchId: number | null = null;
  private currentLocation: Location | null = null;

  async requestLocationPermission(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      return true; // iOS handles permissions automatically
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'طلب إذن الموقع',
          message: 'التطبيق يحتاج إلى الوصول لموقعك لتقديم خدمات أفضل',
          buttonNeutral: 'اسألني لاحقاً',
          buttonNegative: 'إلغاء',
          buttonPositive: 'موافق',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  }

  getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          const location: Location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          };
          this.currentLocation = location;
          resolve(location);
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  }

  startLocationTracking(callback: (location: Location) => void): void {
    this.watchId = Geolocation.watchPosition(
      (position) => {
        const location: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };
        this.currentLocation = location;
        callback(location);
      },
      (error) => {
        console.error('Location tracking error:', error);
      },
      {
        enableHighAccuracy: true,
        distanceFilter: 10, // تحديث كل 10 أمتار
        interval: 5000, // تحديث كل 5 ثواني
      }
    );
  }

  stopLocationTracking(): void {
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // نصف قطر الأرض بالكيلومترات
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}

export default new LocationService();
```

### **4.2 نظام التحليلات الذكية**
```typescript
// src/services/AnalyticsService.ts
import analytics from '@react-native-firebase/analytics';

interface UserEvent {
  event: string;
  parameters?: Record<string, any>;
  timestamp: Date;
}

interface UserBehavior {
  screenViews: string[];
  actions: UserEvent[];
  sessionDuration: number;
  preferences: Record<string, any>;
}

class AnalyticsService {
  private userBehavior: UserBehavior = {
    screenViews: [],
    actions: [],
    sessionDuration: 0,
    preferences: {},
  };

  async logEvent(event: string, parameters?: Record<string, any>): Promise<void> {
    try {
      await analytics().logEvent(event, parameters);
      
      // حفظ الحدث محلياً للتحليل
      this.userBehavior.actions.push({
        event,
        parameters,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error('Analytics error:', error);
    }
  }

  async logScreenView(screenName: string, screenClass?: string): Promise<void> {
    try {
      await analytics().logScreenView({
        screen_name: screenName,
        screen_class: screenClass,
      });
      
      this.userBehavior.screenViews.push(screenName);
    } catch (error) {
      console.error('Screen view logging error:', error);
    }
  }

  async setUserProperty(name: string, value: string): Promise<void> {
    try {
      await analytics().setUserProperty(name, value);
      this.userBehavior.preferences[name] = value;
    } catch (error) {
      console.error('User property setting error:', error);
    }
  }

  async logBookingEvent(booking: Booking): Promise<void> {
    await this.logEvent('booking_created', {
      booking_id: booking.id,
      car_brand: booking.car.brand,
      car_model: booking.car.model,
      total_amount: booking.totalAmount,
      duration_days: booking.durationDays,
      pickup_location: booking.pickupLocation,
    });
  }

  async logSearchEvent(searchFilters: CarFilters): Promise<void> {
    await this.logEvent('car_search', {
      brand: searchFilters.brand,
      price_min: searchFilters.priceMin,
      price_max: searchFilters.priceMax,
      seats: searchFilters.seats,
      location: searchFilters.location,
    });
  }

  async logRecommendationInteraction(recommendation: Recommendation): Promise<void> {
    await this.logEvent('recommendation_interaction', {
      car_id: recommendation.car.id,
      match_score: recommendation.matchPercentage,
      recommendation_type: recommendation.type,
      user_action: 'view',
    });
  }

  getSessionAnalytics(): UserBehavior {
    return this.userBehavior;
  }

  async sendBehaviorData(): Promise<void> {
    try {
      const behaviorData = this.getSessionAnalytics();
      // إرسال بيانات السلوك للخادم للتحليل
      await fetch('/api/analytics/user-behavior', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(behaviorData),
      });
    } catch (error) {
      console.error('Error sending behavior data:', error);
    }
  }
}

export default new AnalyticsService();
```

## 🚀 **خطة التنفيذ:**

### **المرحلة الأولى (شهر 1-2):**
1. تطوير التطبيق الأساسي
2. إعداد نظام التنقل
3. تطوير إدارة الحالة

### **المرحلة الثانية (شهر 3-4):**
1. إضافة المساعد الذكي
2. تطوير نظام التوصيات
3. إضافة نظام التنبيهات

### **المرحلة الثالثة (شهر 5-6):**
1. تطوير نظام المدفوعات
2. إضافة التتبع الذكي
3. تطوير التحليلات

---

**📱✨ هذه الخطة ستجعل تطبيق Nas Laan AI Platform تطبيق موبايل ذكي ومتقدم!** 🚗✨
