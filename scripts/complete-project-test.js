#!/usr/bin/env node

/**
 * Complete Project Test Script for Nas Laan Platform
 * Tests all functionality to ensure the project is fully operational
 */

const https = require('https');
const http = require('http');

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const DEV_TOKEN = 'dev-mock-jwt-token-for-testing';

class CompleteProjectTester {
  constructor() {
    this.results = {
      authentication: { passed: 0, failed: 0, tests: [] },
      api: { passed: 0, failed: 0, tests: [] },
      performance: { passed: 0, failed: 0, tests: [] },
      functionality: { passed: 0, failed: 0, tests: [] }
    };
  }

  async testEndpoint(endpoint, method = 'GET', data = null, expectedStatus = 200) {
    return new Promise((resolve, reject) => {
      const url = new URL(endpoint, BASE_URL);
      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 3000),
        path: url.pathname + url.search,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${DEV_TOKEN}`
        }
      };

      const startTime = Date.now();
      const req = (url.protocol === 'https:' ? https : http).request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          
          let parsedBody;
          try {
            parsedBody = JSON.parse(body);
          } catch (e) {
            parsedBody = { raw: body };
          }

          resolve({
            endpoint,
            method,
            statusCode: res.statusCode,
            duration,
            body: parsedBody,
            expectedStatus,
            success: res.statusCode === expectedStatus,
            timestamp: new Date().toISOString()
          });
        });
      });

      req.on('error', (error) => {
        reject({
          endpoint,
          method,
          error: error.message,
          expectedStatus,
          success: false,
          timestamp: new Date().toISOString()
        });
      });

      if (data) {
        req.write(JSON.stringify(data));
      }
      req.end();
    });
  }

  async runAuthenticationTests() {
    console.log('\n🔐 Testing Authentication System...');
    
    const tests = [
      { endpoint: '/api/user/bookings', description: 'User Bookings Authentication' },
      { endpoint: '/api/ai/recommendations', description: 'AI Recommendations Authentication' },
      { endpoint: '/api/user/dashboard', description: 'User Dashboard Authentication' },
      { endpoint: '/api/bookings', description: 'Bookings Authentication' }
    ];

    for (const test of tests) {
      try {
        const result = await this.testEndpoint(test.endpoint);
        if (result.success) {
          this.results.authentication.passed++;
          this.results.authentication.tests.push({
            name: test.description,
            status: 'PASSED',
            duration: result.duration
          });
          console.log(`  ✅ ${test.description} - ${result.duration}ms`);
        } else {
          this.results.authentication.failed++;
          this.results.authentication.tests.push({
            name: test.description,
            status: 'FAILED',
            error: `Expected ${result.expectedStatus}, got ${result.statusCode}`
          });
          console.log(`  ❌ ${test.description} - Expected ${result.expectedStatus}, got ${result.statusCode}`);
        }
      } catch (error) {
        this.results.authentication.failed++;
        this.results.authentication.tests.push({
          name: test.description,
          status: 'ERROR',
          error: error.error
        });
        console.log(`  ❌ ${test.description} - ${error.error}`);
      }
    }
  }

  async runAPITests() {
    console.log('\n🌐 Testing API Endpoints...');
    
    const tests = [
      { endpoint: '/api/cars', description: 'Cars API' },
      { endpoint: '/api/user/bookings', description: 'User Bookings API' },
      { endpoint: '/api/ai/recommendations', description: 'AI Recommendations API' },
      { endpoint: '/api/user/dashboard', description: 'User Dashboard API' },
      { endpoint: '/api/bookings', description: 'Bookings API' }
    ];

    for (const test of tests) {
      try {
        const result = await this.testEndpoint(test.endpoint);
        if (result.success && result.body.success !== false) {
          this.results.api.passed++;
          this.results.api.tests.push({
            name: test.description,
            status: 'PASSED',
            duration: result.duration,
            dataReceived: !!result.body.data
          });
          console.log(`  ✅ ${test.description} - ${result.duration}ms - Data: ${result.body.data ? 'Yes' : 'No'}`);
        } else {
          this.results.api.failed++;
          this.results.api.tests.push({
            name: test.description,
            status: 'FAILED',
            error: `Status: ${result.statusCode}, Success: ${result.body.success}`
          });
          console.log(`  ❌ ${test.description} - Status: ${result.statusCode}, Success: ${result.body.success}`);
        }
      } catch (error) {
        this.results.api.failed++;
        this.results.api.tests.push({
          name: test.description,
          status: 'ERROR',
          error: error.error
        });
        console.log(`  ❌ ${test.description} - ${error.error}`);
      }
    }
  }

  async runPerformanceTests() {
    console.log('\n⚡ Testing Performance...');
    
    const performanceTests = [
      { endpoint: '/api/user/bookings', description: 'User Bookings Performance' },
      { endpoint: '/api/ai/recommendations', description: 'AI Recommendations Performance' },
      { endpoint: '/api/user/dashboard', description: 'User Dashboard Performance' },
      { endpoint: '/api/cars', description: 'Cars API Performance' }
    ];

    for (const test of performanceTests) {
      const durations = [];
      
      // Run 3 tests per endpoint
      for (let i = 0; i < 3; i++) {
        try {
          const result = await this.testEndpoint(test.endpoint);
          if (result.success) {
            durations.push(result.duration);
          }
        } catch (error) {
          // Skip failed requests in performance test
        }
      }

      if (durations.length > 0) {
        const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
        const maxDuration = Math.max(...durations);
        const minDuration = Math.min(...durations);

        if (avgDuration < 1000) {
          this.results.performance.passed++;
          this.results.performance.tests.push({
            name: test.description,
            status: 'PASSED',
            average: avgDuration,
            min: minDuration,
            max: maxDuration
          });
          console.log(`  ✅ ${test.description} - Avg: ${avgDuration.toFixed(0)}ms (${minDuration}-${maxDuration}ms)`);
        } else {
          this.results.performance.failed++;
          this.results.performance.tests.push({
            name: test.description,
            status: 'SLOW',
            average: avgDuration,
            min: minDuration,
            max: maxDuration
          });
          console.log(`  ⚠️  ${test.description} - Avg: ${avgDuration.toFixed(0)}ms (SLOW)`);
        }
      }
    }
  }

  async runFunctionalityTests() {
    console.log('\n🔧 Testing Core Functionality...');
    
    const tests = [
      {
        name: 'Dashboard Data Loading',
        test: async () => {
          const result = await this.testEndpoint('/api/user/dashboard');
          return result.success && result.body.data && 
                 (result.body.data.totalBookings !== undefined || 
                  result.body.data.recentBookings !== undefined);
        }
      },
      {
        name: 'AI Recommendations Generation',
        test: async () => {
          const result = await this.testEndpoint('/api/ai/recommendations');
          return result.success && result.body.data && 
                 (result.body.data.recommendations || result.body.data);
        }
      },
      {
        name: 'User Bookings Retrieval',
        test: async () => {
          const result = await this.testEndpoint('/api/user/bookings');
          return result.success && result.body.data && Array.isArray(result.body.data);
        }
      },
      {
        name: 'Cars Listing',
        test: async () => {
          const result = await this.testEndpoint('/api/cars');
          return result.success && result.body.data && Array.isArray(result.body.data);
        }
      }
    ];

    for (const test of tests) {
      try {
        const passed = await test.test();
        if (passed) {
          this.results.functionality.passed++;
          this.results.functionality.tests.push({
            name: test.name,
            status: 'PASSED'
          });
          console.log(`  ✅ ${test.name}`);
        } else {
          this.results.functionality.failed++;
          this.results.functionality.tests.push({
            name: test.name,
            status: 'FAILED'
          });
          console.log(`  ❌ ${test.name}`);
        }
      } catch (error) {
        this.results.functionality.failed++;
        this.results.functionality.tests.push({
          name: test.name,
          status: 'ERROR',
          error: error.message
        });
        console.log(`  ❌ ${test.name} - ${error.message}`);
      }
    }
  }

  generateReport() {
    console.log('\n📊 Complete Project Test Results');
    console.log('='.repeat(80));

    const categories = ['authentication', 'api', 'performance', 'functionality'];
    const categoryNames = {
      authentication: '🔐 Authentication',
      api: '🌐 API Endpoints', 
      performance: '⚡ Performance',
      functionality: '🔧 Core Functionality'
    };

    let totalPassed = 0;
    let totalFailed = 0;

    categories.forEach(category => {
      const result = this.results[category];
      const total = result.passed + result.failed;
      const percentage = total > 0 ? ((result.passed / total) * 100).toFixed(1) : 0;
      
      console.log(`\n${categoryNames[category]}:`);
      console.log(`  Passed: ${result.passed}/${total} (${percentage}%)`);
      
      if (result.failed > 0) {
        console.log('  Failed Tests:');
        result.tests.filter(t => t.status !== 'PASSED').forEach(test => {
          console.log(`    ❌ ${test.name} - ${test.status}`);
          if (test.error) console.log(`       Error: ${test.error}`);
        });
      }

      totalPassed += result.passed;
      totalFailed += result.failed;
    });

    const overallTotal = totalPassed + totalFailed;
    const overallPercentage = overallTotal > 0 ? ((totalPassed / overallTotal) * 100).toFixed(1) : 0;

    console.log('\n' + '='.repeat(80));
    console.log('🏆 Overall Results:');
    console.log(`  Total Tests: ${overallTotal}`);
    console.log(`  Passed: ${totalPassed} (${overallPercentage}%)`);
    console.log(`  Failed: ${totalFailed}`);

    if (overallPercentage >= 90) {
      console.log('\n🎉 PROJECT STATUS: EXCELLENT - Ready for Production!');
    } else if (overallPercentage >= 80) {
      console.log('\n✅ PROJECT STATUS: GOOD - Minor issues to address');
    } else if (overallPercentage >= 70) {
      console.log('\n⚠️  PROJECT STATUS: ACCEPTABLE - Needs improvements');
    } else {
      console.log('\n❌ PROJECT STATUS: NEEDS WORK - Critical issues found');
    }

    // Performance summary
    const performanceTests = this.results.performance.tests.filter(t => t.status === 'PASSED');
    if (performanceTests.length > 0) {
      const avgPerformance = performanceTests.reduce((sum, test) => sum + test.average, 0) / performanceTests.length;
      console.log(`\n⚡ Average Performance: ${avgPerformance.toFixed(0)}ms`);
      
      if (avgPerformance < 500) {
        console.log('🚀 Performance: EXCELLENT');
      } else if (avgPerformance < 1000) {
        console.log('✅ Performance: GOOD');
      } else {
        console.log('⚠️  Performance: NEEDS OPTIMIZATION');
      }
    }
  }

  async runAllTests() {
    console.log('🚀 Starting Complete Project Test Suite');
    console.log(`📍 Testing against: ${BASE_URL}`);
    console.log(`🔑 Using dev token: ${DEV_TOKEN.substring(0, 20)}...`);

    await this.runAuthenticationTests();
    await this.runAPITests();
    await this.runPerformanceTests();
    await this.runFunctionalityTests();
    
    this.generateReport();
  }
}

async function main() {
  const tester = new CompleteProjectTester();
  
  try {
    await tester.runAllTests();
  } catch (error) {
    console.error('Test suite failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = CompleteProjectTester;
