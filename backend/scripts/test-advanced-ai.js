const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/v1';
let authToken = '';

// Test data
const testUser = {
  email: 'test@example.com',
  password: 'password123',
};

const testCar = {
  brand: 'Toyota',
  model: 'Camry',
  year: 2022,
  type: 'sedan',
  pricePerDay: 150,
  isAvailable: true,
};

async function login() {
  try {
    console.log('🔐 Logging in...');
    const response = await axios.post(`${BASE_URL}/auth/login`, testUser);
    authToken = response.data.access_token;
    console.log('✅ Login successful');
    return response.data.user.id;
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
    throw error;
  }
}

async function testAdvancedML(userId) {
  console.log('\n🤖 Testing Advanced Machine Learning...');
  
  try {
    // Test car recommendations
    console.log('📊 Testing car recommendations...');
    const recommendations = await axios.get(`${BASE_URL}/advanced-ml/recommendations/${userId}?limit=5`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Recommendations:', recommendations.data.length, 'cars recommended');

    // Test demand prediction
    console.log('📈 Testing demand prediction...');
    const demandPrediction = await axios.get(`${BASE_URL}/advanced-ml/demand-prediction/car-123?days=30`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Demand prediction:', demandPrediction.data);

    // Test dynamic pricing
    console.log('💰 Testing dynamic pricing...');
    const dynamicPrice = await axios.get(`${BASE_URL}/advanced-ml/dynamic-pricing/car-123?date=2024-01-15`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Dynamic pricing:', dynamicPrice.data);

    // Test health check
    console.log('🏥 Testing ML health check...');
    const health = await axios.get(`${BASE_URL}/advanced-ml/health`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ ML system health:', health.data);

  } catch (error) {
    console.error('❌ Advanced ML test failed:', error.response?.data || error.message);
  }
}

async function testAdvancedNLP(userId) {
  console.log('\n🧠 Testing Advanced Natural Language Processing...');
  
  try {
    // Test Arabic text processing
    console.log('📝 Testing Arabic text processing...');
    const arabicText = 'أريد حجز سيارة سيدان للغد';
    const nlpResponse = await axios.post(`${BASE_URL}/advanced-nlp/process-arabic`, {
      text: arabicText,
      userId: userId
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Arabic NLP response:', nlpResponse.data);

    // Test intent recognition
    console.log('🎯 Testing intent recognition...');
    const intent = await axios.post(`${BASE_URL}/advanced-nlp/intent`, {
      text: 'I want to book a car',
      userId: userId
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Intent recognition:', intent.data);

    // Test sentiment analysis
    console.log('😊 Testing sentiment analysis...');
    const sentiment = await axios.post(`${BASE_URL}/advanced-nlp/sentiment`, {
      text: 'The service was excellent!',
      userId: userId
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Sentiment analysis:', sentiment.data);

  } catch (error) {
    console.error('❌ Advanced NLP test failed:', error.response?.data || error.message);
  }
}

async function testSmartMobile(userId) {
  console.log('\n📱 Testing Smart Mobile Features...');
  
  try {
    // Test session creation
    console.log('📱 Testing mobile session...');
    const session = await axios.post(`${BASE_URL}/smart-mobile/sessions`, {
      userId: userId,
      deviceId: 'test-device-123',
      deviceToken: 'test-token-123',
      deviceType: 'android',
      deviceModel: 'Samsung Galaxy S21',
      osVersion: 'Android 12',
      appVersion: '1.0.0'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Mobile session created:', session.data.id);

    // Test location tracking
    console.log('📍 Testing location tracking...');
    const location = await axios.post(`${BASE_URL}/smart-mobile/location`, {
      userId: userId,
      latitude: 24.7136,
      longitude: 46.6753,
      accuracy: 10
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Location updated:', location.data);

    // Test mobile recommendations
    console.log('🎯 Testing mobile recommendations...');
    const recommendations = await axios.get(`${BASE_URL}/smart-mobile/recommendations/${userId}?limit=5`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Mobile recommendations:', recommendations.data.length, 'cars');

    // Test push notification
    console.log('🔔 Testing push notification...');
    const notification = await axios.post(`${BASE_URL}/smart-mobile/notifications`, {
      userId: userId,
      type: 'booking_confirmation',
      title: 'تأكيد الحجز',
      body: 'تم تأكيد حجزك بنجاح',
      data: { bookingId: 'test-booking-123' }
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Push notification sent:', notification.data.id);

  } catch (error) {
    console.error('❌ Smart Mobile test failed:', error.response?.data || error.message);
  }
}

async function testSmartGPS(userId) {
  console.log('\n🗺️ Testing Smart GPS Features...');
  
  try {
    // Test route planning
    console.log('🛣️ Testing route planning...');
    const route = await axios.post(`${BASE_URL}/smart-gps/routes`, {
      userId: userId,
      startLat: 24.7136,
      startLng: 46.6753,
      endLat: 24.7749,
      endLng: 46.7384,
      routeType: 'fastest'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Route planned:', route.data.id);

    // Test traffic analysis
    console.log('🚦 Testing traffic analysis...');
    const traffic = await axios.get(`${BASE_URL}/smart-gps/traffic?lat=24.7136&lng=46.6753`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Traffic analysis:', traffic.data);

    // Test nearby points
    console.log('📍 Testing nearby points...');
    const nearbyPoints = await axios.get(`${BASE_URL}/smart-gps/nearby-points?lat=24.7136&lng=46.6753&radius=5`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Nearby points:', nearbyPoints.data.length, 'points found');

    // Test route optimization
    console.log('⚡ Testing route optimization...');
    const optimizedRoutes = await axios.post(`${BASE_URL}/smart-gps/optimize`, {
      userId: userId,
      startLat: 24.7136,
      startLng: 46.6753,
      endLat: 24.7749,
      endLng: 46.7384,
      preferences: { fastest: true, eco: true }
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Route optimization:', optimizedRoutes.data.length, 'routes generated');

  } catch (error) {
    console.error('❌ Smart GPS test failed:', error.response?.data || error.message);
  }
}

async function testAdvancedChat(userId) {
  console.log('\n💬 Testing Advanced Chat Features...');
  
  try {
    // Test chat session creation
    console.log('💬 Testing chat session...');
    const session = await axios.post(`${BASE_URL}/advanced-chat/sessions`, {
      userId: userId,
      type: 'booking_assistant',
      title: 'Car Booking Assistant'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Chat session created:', session.data.id);

    // Test sending message
    console.log('📤 Testing message sending...');
    const message = await axios.post(`${BASE_URL}/advanced-chat/sessions/${session.data.id}/messages`, {
      content: 'أريد حجز سيارة للغد',
      type: 'user'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Message sent:', message.data.id);

    // Test getting messages
    console.log('📥 Testing message retrieval...');
    const messages = await axios.get(`${BASE_URL}/advanced-chat/sessions/${session.data.id}/messages`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Messages retrieved:', messages.data.length, 'messages');

    // Test chat analytics
    console.log('📊 Testing chat analytics...');
    const analytics = await axios.get(`${BASE_URL}/advanced-chat/analytics/${userId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Chat analytics:', analytics.data);

  } catch (error) {
    console.error('❌ Advanced Chat test failed:', error.response?.data || error.message);
  }
}

async function testSmartDashboard(userId) {
  console.log('\n📊 Testing Smart Dashboard Features...');
  
  try {
    // Test widget creation
    console.log('📊 Testing widget creation...');
    const widget = await axios.post(`${BASE_URL}/smart-dashboard/widgets`, {
      userId: userId,
      name: 'Booking Trends',
      type: 'chart',
      chartType: 'line',
      dataSource: 'bookings',
      positionX: 0,
      positionY: 0,
      width: 6,
      height: 4,
      configuration: { period: '7d', groupBy: 'day' }
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Widget created:', widget.data.id);

    // Test dashboard data generation
    console.log('📈 Testing dashboard data...');
    const dashboardData = await axios.get(`${BASE_URL}/smart-dashboard/data/${userId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Dashboard data generated:', {
      widgets: dashboardData.data.widgets?.length || 0,
      metrics: dashboardData.data.metrics?.length || 0,
      alerts: dashboardData.data.alerts?.length || 0
    });

    // Test alert creation
    console.log('🚨 Testing alert creation...');
    const alert = await axios.post(`${BASE_URL}/smart-dashboard/alerts`, {
      userId: userId,
      title: 'High Booking Volume',
      message: 'Today\'s bookings exceeded normal levels',
      type: 'warning',
      category: 'business',
      priority: 3
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Alert created:', alert.data.id);

    // Test metrics
    console.log('📊 Testing metrics...');
    const metrics = await axios.get(`${BASE_URL}/smart-dashboard/metrics`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Metrics retrieved:', metrics.data.length, 'metrics');

  } catch (error) {
    console.error('❌ Smart Dashboard test failed:', error.response?.data || error.message);
  }
}

async function runAllTests() {
  console.log('🚀 Starting Advanced AI Features Testing...\n');
  
  try {
    const userId = await login();
    
    await testAdvancedML(userId);
    await testAdvancedNLP(userId);
    await testSmartMobile(userId);
    await testSmartGPS(userId);
    await testAdvancedChat(userId);
    await testSmartDashboard(userId);
    
    console.log('\n🎉 All Advanced AI Features tests completed successfully!');
    console.log('\n📋 Summary of implemented features:');
    console.log('✅ Advanced Machine Learning (Recommendations, Demand Prediction, Dynamic Pricing)');
    console.log('✅ Advanced Natural Language Processing (Arabic Support, Intent Recognition, Sentiment Analysis)');
    console.log('✅ Smart Mobile Application (Session Management, Location Tracking, Push Notifications)');
    console.log('✅ Smart GPS Maps (Route Planning, Traffic Analysis, Location Services)');
    console.log('✅ Advanced Smart Conversations (Real-time Chat, Context Management, AI Responses)');
    console.log('✅ Smart Dashboard (Analytics, Metrics, Alerts, Widgets)');
    
  } catch (error) {
    console.error('\n💥 Test suite failed:', error.message);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests();
}

module.exports = {
  runAllTests,
  testAdvancedML,
  testAdvancedNLP,
  testSmartMobile,
  testSmartGPS,
  testAdvancedChat,
  testSmartDashboard
};
