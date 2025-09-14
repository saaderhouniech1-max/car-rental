#!/usr/bin/env node

/**
 * Nas Laan AI Platform - API Testing Script
 * This script tests all API endpoints to ensure they work correctly
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:3002/api/v1';
const TEST_EMAIL = 'user1@example.com';
const TEST_PASSWORD = 'password123';

let authToken = null;

// Test data
const testData = {
  user: {
    email: 'testuser@example.com',
    password: 'password123',
    first_name: 'Test',
    last_name: 'User',
    phone: '+966501234572'
  },
  car: {
    make: 'Tesla',
    model: 'Model 3',
    year: 2023,
    license_plate: 'TES-1234',
    color: 'Red',
    fuel_type: 'electric',
    transmission: 'automatic',
    seats: 5,
    daily_rate: 200.00,
    description: 'Electric car with autopilot'
  },
  booking: {
    car_id: null,
    start_date: '2024-03-01T10:00:00Z',
    end_date: '2024-03-03T18:00:00Z',
    pickup_location: 'Riyadh Airport',
    return_location: 'Riyadh Airport',
    passengers: 2
  }
};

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
  log('\n🔐 Testing Authentication...', 'info');
  
  // Test registration
  log('Testing user registration...', 'info');
  const registerResult = await makeRequest('POST', '/auth/register', testData.user);
  if (registerResult.success) {
    log('✅ Registration successful', 'success');
  } else {
    log(`❌ Registration failed: ${registerResult.error?.message || registerResult.error}`, 'error');
  }
  
  // Test login
  log('Testing user login...', 'info');
  const loginResult = await makeRequest('POST', '/auth/login', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD
  });
  
  if (loginResult.success) {
    authToken = loginResult.data.access_token;
    log('✅ Login successful', 'success');
  } else {
    log(`❌ Login failed: ${loginResult.error?.message || loginResult.error}`, 'error');
  }
}

async function testCars() {
  log('\n🚗 Testing Cars API...', 'info');
  
  // Test get all cars
  log('Testing get all cars...', 'info');
  const carsResult = await makeRequest('GET', '/cars');
  if (carsResult.success) {
    log(`✅ Found ${carsResult.data.cars?.length || 0} cars`, 'success');
    if (carsResult.data.cars?.length > 0) {
      testData.booking.car_id = carsResult.data.cars[0].id;
    }
  } else {
    log(`❌ Get cars failed: ${carsResult.error?.message || carsResult.error}`, 'error');
  }
  
  // Test create car (requires admin token)
  log('Testing create car...', 'info');
  const createCarResult = await makeRequest('POST', '/cars', testData.car, {
    Authorization: `Bearer ${authToken}`
  });
  if (createCarResult.success) {
    log('✅ Create car successful', 'success');
  } else {
    log(`❌ Create car failed: ${createCarResult.error?.message || createCarResult.error}`, 'error');
  }
}

async function testBookings() {
  log('\n📅 Testing Bookings API...', 'info');
  
  if (!testData.booking.car_id) {
    log('⚠️  No car ID available, skipping booking tests', 'warning');
    return;
  }
  
  // Test create booking
  log('Testing create booking...', 'info');
  const createBookingResult = await makeRequest('POST', '/bookings', testData.booking, {
    Authorization: `Bearer ${authToken}`
  });
  if (createBookingResult.success) {
    log('✅ Create booking successful', 'success');
  } else {
    log(`❌ Create booking failed: ${createBookingResult.error?.message || createBookingResult.error}`, 'error');
  }
  
  // Test get all bookings
  log('Testing get all bookings...', 'info');
  const bookingsResult = await makeRequest('GET', '/bookings', null, {
    Authorization: `Bearer ${authToken}`
  });
  if (bookingsResult.success) {
    log(`✅ Found ${bookingsResult.data.bookings?.length || 0} bookings`, 'success');
  } else {
    log(`❌ Get bookings failed: ${bookingsResult.error?.message || bookingsResult.error}`, 'error');
  }
}

async function testPayments() {
  log('\n💳 Testing Payments API...', 'info');
  
  // Test get all payments
  log('Testing get all payments...', 'info');
  const paymentsResult = await makeRequest('GET', '/payments', null, {
    Authorization: `Bearer ${authToken}`
  });
  if (paymentsResult.success) {
    log(`✅ Found ${paymentsResult.data.payments?.length || 0} payments`, 'success');
  } else {
    log(`❌ Get payments failed: ${paymentsResult.error?.message || paymentsResult.error}`, 'error');
  }
}

async function testReviews() {
  log('\n⭐ Testing Reviews API...', 'info');
  
  // Test get all reviews
  log('Testing get all reviews...', 'info');
  const reviewsResult = await makeRequest('GET', '/reviews');
  if (reviewsResult.success) {
    log(`✅ Found ${reviewsResult.data.reviews?.length || 0} reviews`, 'success');
  } else {
    log(`❌ Get reviews failed: ${reviewsResult.error?.message || reviewsResult.error}`, 'error');
  }
}

async function testNotifications() {
  log('\n🔔 Testing Notifications API...', 'info');
  
  // Test get all notifications
  log('Testing get all notifications...', 'info');
  const notificationsResult = await makeRequest('GET', '/notifications', null, {
    Authorization: `Bearer ${authToken}`
  });
  if (notificationsResult.success) {
    log(`✅ Found ${notificationsResult.data.notifications?.length || 0} notifications`, 'success');
  } else {
    log(`❌ Get notifications failed: ${notificationsResult.error?.message || notificationsResult.error}`, 'error');
  }
}

async function testHealthCheck() {
  log('\n🏥 Testing Health Check...', 'info');
  
  const healthResult = await makeRequest('GET', '/health');
  if (healthResult.success) {
    log('✅ Health check passed', 'success');
  } else {
    log(`❌ Health check failed: ${healthResult.error?.message || healthResult.error}`, 'error');
  }
}

// Main test function
async function runAllTests() {
  log('🚀 Starting Nas Laan API Tests...', 'info');
  log(`📍 API Base URL: ${API_BASE_URL}`, 'info');
  
  try {
    await testHealthCheck();
    await testAuthentication();
    await testCars();
    await testBookings();
    await testPayments();
    await testReviews();
    await testNotifications();
    
    log('\n🎉 All tests completed!', 'success');
  } catch (error) {
    log(`💥 Test execution failed: ${error.message}`, 'error');
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runAllTests()
    .then(() => {
      log('\n✨ API testing completed successfully!', 'success');
      process.exit(0);
    })
    .catch((error) => {
      log(`💥 API testing failed: ${error.message}`, 'error');
      process.exit(1);
    });
}

module.exports = { runAllTests };
