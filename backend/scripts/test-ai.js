#!/usr/bin/env node

/**
 * Nas Laan AI Platform - AI Testing Script
 * This script tests all AI features to ensure they work correctly
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:3001/api/v1';
const TEST_EMAIL = 'admin@naslaan.com';
const TEST_PASSWORD = 'password123';

let authToken = null;

// Utility functions
const log = (message, type = 'info') => {
  const colors = {
    info: '\x1b[36m',    // Cyan
    success: '\x1b[32m', // Green
    error: '\x1b[31m',   // Red
    warning: '\x1b[33m'  // Yellow
  };
  console.log(`${colors[type]}${message}\x1b[0m`);
};

const makeRequest = async (method, endpoint, data = null, headers = {}) => {
  try {
    const config = {
      method,
      url: `${API_BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status
    };
  }
};

// Test functions
async function testAuthentication() {
  log('\n🔐 Testing Authentication for AI...', 'info');
  
  const loginResult = await makeRequest('POST', '/auth/login', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD
  });

  if (loginResult.success) {
    authToken = loginResult.data.access_token;
    log('✅ Login successful for AI testing', 'success');
  } else {
    log(`❌ Login failed: ${loginResult.error?.message || loginResult.error}`, 'error');
  }
}

async function testAIRecommendations() {
  log('\n🤖 Testing AI Recommendations...', 'info');
  
  const preferences = {
    preferredBrands: ['Toyota', 'Honda'],
    budgetRange: { min: 100, max: 300 },
    passengerCount: 5
  };

  const result = await makeRequest('POST', '/ai/recommendations', preferences, {
    Authorization: `Bearer ${authToken}`
  });

  if (result.success) {
    log(`✅ AI Recommendations successful - Found ${result.data.length} recommendations`, 'success');
    if (result.data.length > 0) {
      log(`   Top recommendation: ${result.data[0].car.brand} ${result.data[0].car.model} (Score: ${result.data[0].score})`, 'info');
    }
  } else {
    log(`❌ AI Recommendations failed: ${result.error?.message || result.error}`, 'error');
  }
}

async function testAIAssistant() {
  log('\n💬 Testing AI Assistant...', 'info');
  
  const queries = [
    { text: 'أريد سيارة Toyota لـ 5 أشخاص' },
    { text: 'ما هو سعر BMW X5؟' },
    { text: 'أريد حجز سيارة' },
    { text: 'مساعدة' }
  ];

  for (const query of queries) {
    log(`   Testing query: "${query.text}"`, 'info');
    
    const result = await makeRequest('POST', '/ai/assistant/query', query, {
      Authorization: `Bearer ${authToken}`
    });

    if (result.success) {
      log(`   ✅ Response: ${result.data.text.substring(0, 50)}...`, 'success');
    } else {
      log(`   ❌ Failed: ${result.error?.message || result.error}`, 'error');
    }
  }
}

async function testAITripPlanning() {
  log('\n🗺️ Testing AI Trip Planning...', 'info');
  
  const tripData = {
    destination: 'مطار الرياض',
    startDate: '2024-03-01T10:00:00Z',
    endDate: '2024-03-03T18:00:00Z'
  };

  const result = await makeRequest('POST', '/ai/assistant/trip-planning', tripData, {
    Authorization: `Bearer ${authToken}`
  });

  if (result.success) {
    log('✅ AI Trip Planning successful', 'success');
    log(`   Route: ${result.data.route.join(' → ')}`, 'info');
    log(`   Estimated Cost: ${result.data.estimatedCost} SAR`, 'info');
    log(`   Duration: ${result.data.duration} days`, 'info');
  } else {
    log(`❌ AI Trip Planning failed: ${result.error?.message || result.error}`, 'error');
  }
}

async function testAIPredictions() {
  log('\n🔮 Testing AI Predictions...', 'info');
  
  // Get first car ID for testing
  const carsResult = await makeRequest('GET', '/cars');
  if (!carsResult.success || !carsResult.data.cars?.length) {
    log('❌ No cars available for prediction testing', 'error');
    return;
  }

  const carId = carsResult.data.cars[0].id;

  // Test demand prediction
  log('   Testing Demand Prediction...', 'info');
  const demandResult = await makeRequest('GET', `/ai/predictions/demand/${carId}?days=7`, null, {
    Authorization: `Bearer ${authToken}`
  });

  if (demandResult.success) {
    log(`   ✅ Demand Prediction successful - ${demandResult.data.length} predictions`, 'success');
  } else {
    log(`   ❌ Demand Prediction failed: ${demandResult.error?.message || demandResult.error}`, 'error');
  }

  // Test price optimization
  log('   Testing Price Optimization...', 'info');
  const priceResult = await makeRequest('GET', `/ai/optimization/pricing/${carId}`, null, {
    Authorization: `Bearer ${authToken}`
  });

  if (priceResult.success) {
    log('   ✅ Price Optimization successful', 'success');
    log(`   Current Price: ${priceResult.data.currentPrice} SAR`, 'info');
    log(`   Recommended Price: ${priceResult.data.recommendedPrice} SAR`, 'info');
  } else {
    log(`   ❌ Price Optimization failed: ${priceResult.error?.message || priceResult.error}`, 'error');
  }

  // Test maintenance prediction
  log('   Testing Maintenance Prediction...', 'info');
  const maintenanceResult = await makeRequest('GET', `/ai/predictions/maintenance/${carId}`, null, {
    Authorization: `Bearer ${authToken}`
  });

  if (maintenanceResult.success) {
    log('   ✅ Maintenance Prediction successful', 'success');
    log(`   Next Maintenance: ${maintenanceResult.data.nextMaintenanceDate}`, 'info');
    log(`   Type: ${maintenanceResult.data.maintenanceType}`, 'info');
  } else {
    log(`   ❌ Maintenance Prediction failed: ${maintenanceResult.error?.message || maintenanceResult.error}`, 'error');
  }
}

async function testAIAnalytics() {
  log('\n📊 Testing AI Analytics...', 'info');
  
  // Test user preferences analysis
  log('   Testing User Preferences Analysis...', 'info');
  const preferencesResult = await makeRequest('GET', '/ai/analytics/user-preferences', null, {
    Authorization: `Bearer ${authToken}`
  });

  if (preferencesResult.success) {
    log('   ✅ User Preferences Analysis successful', 'success');
    log(`   User ID: ${preferencesResult.data.userId}`, 'info');
  } else {
    log(`   ❌ User Preferences Analysis failed: ${preferencesResult.error?.message || preferencesResult.error}`, 'error');
  }

  // Test market insights
  log('   Testing Market Insights...', 'info');
  const insightsResult = await makeRequest('GET', '/ai/analytics/market-insights', null, {
    Authorization: `Bearer ${authToken}`
  });

  if (insightsResult.success) {
    log('   ✅ Market Insights successful', 'success');
    log(`   Total Cars: ${insightsResult.data.totalCars}`, 'info');
    log(`   Total Bookings: ${insightsResult.data.totalBookings}`, 'info');
    log(`   Average Rating: ${insightsResult.data.averageRating}`, 'info');
  } else {
    log(`   ❌ Market Insights failed: ${insightsResult.error?.message || insightsResult.error}`, 'error');
  }
}

async function testAIHelp() {
  log('\n❓ Testing AI Help...', 'info');
  
  const result = await makeRequest('GET', '/ai/assistant/help', null, {
    Authorization: `Bearer ${authToken}`
  });

  if (result.success) {
    log('✅ AI Help successful', 'success');
    log(`   Response: ${result.data.text.substring(0, 100)}...`, 'info');
  } else {
    log(`❌ AI Help failed: ${result.error?.message || result.error}`, 'error');
  }
}

// Main test function
async function runAITests() {
  log('🚀 Starting Nas Laan AI Tests...', 'info');
  log(`📍 API Base URL: ${API_BASE_URL}`, 'info');

  try {
    await testAuthentication();
    
    if (!authToken) {
      log('❌ Cannot proceed without authentication', 'error');
      return;
    }

    await testAIRecommendations();
    await testAIAssistant();
    await testAITripPlanning();
    await testAIPredictions();
    await testAIAnalytics();
    await testAIHelp();

    log('\n🎉 All AI tests completed!', 'success');
  } catch (error) {
    log(`💥 AI test execution failed: ${error.message}`, 'error');
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runAITests()
    .then(() => {
      log('\n✨ AI testing completed successfully!', 'success');
      process.exit(0);
    })
    .catch((error) => {
      log(`💥 AI testing failed: ${error.message}`, 'error');
      process.exit(1);
    });
}

module.exports = { runAITests };
