#!/usr/bin/env node

/**
 * Performance Testing Script for Nas Laan Platform
 * Tests API endpoints and measures response times
 */

const https = require('https');
const http = require('http');

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const ENDPOINTS = [
  '/api/user/bookings',
  '/api/ai/recommendations',
  '/api/user/dashboard',
  '/api/cars',
  '/api/bookings'
];

class PerformanceTester {
  constructor() {
    this.results = [];
  }

  async testEndpoint(endpoint, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
      const url = new URL(endpoint, BASE_URL);
      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 3000),
        path: url.pathname + url.search,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-jwt-token-for-testing'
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
          
          resolve({
            endpoint,
            method,
            statusCode: res.statusCode,
            duration,
            timestamp: new Date().toISOString()
          });
        });
      });

      req.on('error', (error) => {
        reject({
          endpoint,
            method,
            error: error.message,
            timestamp: new Date().toISOString()
        });
      });

      if (data) {
        req.write(JSON.stringify(data));
      }
      req.end();
    });
  }

  async runTests(iterations = 3) {
    console.log(`🚀 Starting performance tests for ${BASE_URL}`);
    console.log(`📊 Testing ${iterations} iterations per endpoint\n`);

    for (const endpoint of ENDPOINTS) {
      console.log(`Testing ${endpoint}...`);
      const endpointResults = [];

      for (let i = 0; i < iterations; i++) {
        try {
          const result = await this.testEndpoint(endpoint);
          endpointResults.push(result);
          process.stdout.write('.');
        } catch (error) {
          endpointResults.push(error);
          process.stdout.write('x');
        }
        // Small delay between requests
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      this.results.push({
        endpoint,
        results: endpointResults
      });
      console.log('');
    }
  }

  generateReport() {
    console.log('\n📈 Performance Test Results\n');
    console.log('='.repeat(80));

    this.results.forEach(({ endpoint, results }) => {
      const successfulResults = results.filter(r => !r.error);
      const failedResults = results.filter(r => r.error);

      if (successfulResults.length === 0) {
        console.log(`❌ ${endpoint}`);
        console.log(`   All requests failed`);
        console.log('');
        return;
      }

      const durations = successfulResults.map(r => r.duration);
      const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
      const minDuration = Math.min(...durations);
      const maxDuration = Math.max(...durations);

      const status = avgDuration < 1000 ? '✅' : avgDuration < 3000 ? '⚠️' : '❌';

      console.log(`${status} ${endpoint}`);
      console.log(`   Average: ${avgDuration.toFixed(0)}ms`);
      console.log(`   Min: ${minDuration}ms`);
      console.log(`   Max: ${maxDuration}ms`);
      console.log(`   Success Rate: ${successfulResults.length}/${results.length} (${(successfulResults.length/results.length*100).toFixed(0)}%)`);
      
      if (failedResults.length > 0) {
        console.log(`   Errors: ${failedResults.length}`);
      }
      console.log('');
    });

    // Summary
    const allDurations = this.results.flatMap(r => 
      r.results.filter(result => !result.error).map(result => result.duration)
    );
    
    if (allDurations.length > 0) {
      const overallAvg = allDurations.reduce((a, b) => a + b, 0) / allDurations.length;
      console.log('📊 Summary');
      console.log(`   Overall Average Response Time: ${overallAvg.toFixed(0)}ms`);
      console.log(`   Total Requests: ${allDurations.length}`);
      
      if (overallAvg > 2000) {
        console.log('   ⚠️  Performance needs improvement');
      } else if (overallAvg > 1000) {
        console.log('   ⚠️  Performance is acceptable but could be better');
      } else {
        console.log('   ✅ Performance is good');
      }
    }
  }
}

async function main() {
  const tester = new PerformanceTester();
  
  try {
    await tester.runTests(3);
    tester.generateReport();
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = PerformanceTester;
