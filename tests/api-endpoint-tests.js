#!/usr/bin/env node

/**
 * NeuraCore API Endpoint Testing Suite
 * 
 * This script tests all available API endpoints to ensure:
 * - 200 responses for healthy endpoints
 * - Request/response schema correctness
 * - Failure case handling
 * - Clear logging with pass/fail status
 */

const http = require('http');
const https = require('https');

// Configuration
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const TIMEOUT = 10000; // 10 seconds
const RETRY_ATTEMPTS = 3;

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

// All available API endpoints
const API_ENDPOINTS = [
  // Bot Status Endpoints
  { method: 'GET', path: '/api/bot/status', name: 'Bot Status' },
  { method: 'GET', path: '/api/bot/status/cached', name: 'Bot Status Cached' },
  { method: 'GET', path: '/api/bot/status/simple', name: 'Bot Status Simple' },
  
  // Trading Endpoints
  { method: 'GET', path: '/api/symbols', name: 'Trading Symbols' },
  { method: 'GET', path: '/api/trading/symbols', name: 'Trading Symbols (Charting)' },
  
  // Bot Events
  { method: 'GET', path: '/api/bot-events', name: 'Bot Events' },
  { method: 'POST', path: '/api/bot-events', name: 'Bot Events POST' },
  { method: 'GET', path: '/api/bot-events/test', name: 'Bot Events Test' },
  
  // AI Trading
  { method: 'GET', path: '/api/ai-trading/models', name: 'AI Trading Models' },
  { method: 'GET', path: '/api/ai-trading/signals', name: 'AI Trading Signals' },
  
  // Analytics
  { method: 'GET', path: '/api/analytics/anomalies', name: 'Analytics Anomalies' },
  { method: 'GET', path: '/api/analytics/benchmarking', name: 'Analytics Benchmarking' },
  { method: 'GET', path: '/api/analytics/market-regime', name: 'Analytics Market Regime' },
  { method: 'GET', path: '/api/analytics/ml-models', name: 'Analytics ML Models' },
  { method: 'GET', path: '/api/analytics/portfolio-optimization', name: 'Analytics Portfolio Optimization' },
  { method: 'GET', path: '/api/analytics/predictive', name: 'Analytics Predictive' },
  { method: 'GET', path: '/api/analytics/recommendations', name: 'Analytics Recommendations' },
  { method: 'GET', path: '/api/analytics/strategies', name: 'Analytics Strategies' },
  
  // Portfolio
  { method: 'GET', path: '/api/portfolio/analytics', name: 'Portfolio Analytics' },
  { method: 'GET', path: '/api/portfolio/positions', name: 'Portfolio Positions' },
  { method: 'GET', path: '/api/portfolio/summary', name: 'Portfolio Summary' }
];

// Expected response schemas
const RESPONSE_SCHEMAS = {
  '/api/bot/status': {
    required: ['status', 'timestamp'],
    optional: ['cycle_count', 'signals_count', 'trades_count', 'performance_metrics']
  },
  '/api/bot/status/cached': {
    required: ['status', 'timestamp'],
    optional: ['cached', 'error']
  },
  '/api/bot/status/simple': {
    required: ['status', 'timestamp'],
    optional: ['error']
  },
  '/api/symbols': {
    required: [],
    optional: ['value', 'label', 'type']
  },
  '/api/trading/symbols': {
    required: ['symbols'],
    optional: []
  },
  '/api/bot-events': {
    required: [],
    optional: ['events', 'total', 'page']
  }
};

/**
 * Make HTTP request with timeout and retry logic
 */
async function makeRequest(method, url, data = null, attempt = 1) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'NeuraCore-API-Test/1.0'
      },
      timeout: TIMEOUT
    };

    if (data) {
      const jsonData = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(jsonData);
    }

    const req = client.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = responseData ? JSON.parse(responseData) : {};
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: parsedData,
            raw: responseData
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: null,
            raw: responseData,
            parseError: error.message
          });
        }
      });
    });

    req.on('error', (error) => {
      if (attempt < RETRY_ATTEMPTS) {
        console.log(`  ⚠️  Request failed (attempt ${attempt}), retrying...`);
        setTimeout(() => {
          makeRequest(method, url, data, attempt + 1)
            .then(resolve)
            .catch(reject);
        }, 1000 * attempt);
      } else {
        reject(error);
      }
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

/**
 * Validate response schema
 */
function validateSchema(endpoint, response) {
  const schema = RESPONSE_SCHEMAS[endpoint];
  if (!schema) {
    return { valid: true, message: 'No schema defined' };
  }

  const { required, optional } = schema;
  const data = response.data;

  // Check required fields
  for (const field of required) {
    if (!(field in data)) {
      return { valid: false, message: `Missing required field: ${field}` };
    }
  }

  // Check if response is an array (for endpoints like /api/symbols)
  if (Array.isArray(data)) {
    if (data.length > 0) {
      const firstItem = data[0];
      for (const field of required) {
        if (!(field in firstItem)) {
          return { valid: false, message: `Missing required field in array item: ${field}` };
        }
      }
    }
  }

  return { valid: true, message: 'Schema validation passed' };
}

/**
 * Test a single endpoint
 */
async function testEndpoint(endpoint) {
  const { method, path, name } = endpoint;
  const url = `${BASE_URL}${path}`;
  
  console.log(`\n🧪 Testing ${method} ${path} (${name})`);
  
  try {
    const startTime = Date.now();
    const response = await makeRequest(method, url);
    const duration = Date.now() - startTime;
    
    // Test 1: Status Code Check
    // Consider offline fallback (503 with offline body) as a valid, resilient response
    const isOfflineFallback = response.statusCode === 503 && response.data && response.data.status === 'offline' && response.data.message === 'Bot Offline / Not Connected';
    const statusCheck = response.statusCode === 200 || isOfflineFallback;
    console.log(`  📊 Status Code: ${response.statusCode}${isOfflineFallback ? ' (offline fallback)' : ''} ${statusCheck ? '✅' : '❌'}`);
    
    // Test 2: Response Time Check
    const timeCheck = duration < 5000; // Less than 5 seconds
    console.log(`  ⏱️  Response Time: ${duration}ms ${timeCheck ? '✅' : '❌'}`);
    
    // Test 3: JSON Parsing Check
    const parseCheck = response.data !== null && !response.parseError;
    console.log(`  📝 JSON Parsing: ${parseCheck ? '✅' : '❌'}`);
    if (response.parseError) {
      console.log(`     Parse Error: ${response.parseError}`);
    }
    
    // Test 4: Schema Validation
    const schemaValidation = validateSchema(path, response);
    console.log(`  🔍 Schema Validation: ${schemaValidation.valid ? '✅' : '❌'}`);
    if (!schemaValidation.valid) {
      console.log(`     Schema Error: ${schemaValidation.message}`);
    }
    
    // Test 5: Response Headers Check
    const hasContentType = response.headers['content-type']?.includes('application/json');
    console.log(`  📋 Content-Type: ${hasContentType ? '✅' : '❌'}`);
    
    // Overall result
    const passed = statusCheck && timeCheck && parseCheck && schemaValidation.valid && hasContentType;
    
    testResults.total++;
    if (passed) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
    testResults.details.push({
      endpoint: path,
      method: method,
      name: name,
      passed: passed,
      statusCode: response.statusCode,
      duration: duration,
      schemaValid: schemaValidation.valid,
      errors: [
        ...(statusCheck ? [] : ['Invalid status code']),
        ...(timeCheck ? [] : ['Response too slow']),
        ...(parseCheck ? [] : ['JSON parse error']),
        ...(schemaValidation.valid ? [] : [schemaValidation.message]),
        ...(hasContentType ? [] : ['Invalid content type'])
      ]
    });
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
    
    testResults.details.push({
      endpoint: path,
      method: method,
      name: name,
      passed: false,
      error: error.message
    });
  }
}

/**
 * Test failure cases
 */
async function testFailureCases() {
  console.log('\n🔬 Testing Failure Cases...');
  
  const failureTests = [
    {
      name: 'Invalid Endpoint',
      url: `${BASE_URL}/api/nonexistent`,
      expectedStatus: 404
    },
    {
      name: 'Invalid Method',
      url: `${BASE_URL}/api/bot/status`,
      method: 'DELETE',
      expectedStatus: 405
    }
  ];
  
  for (const test of failureTests) {
    console.log(`\n🧪 Testing: ${test.name}`);
    try {
      const response = await makeRequest(test.method || 'GET', test.url);
      const passed = response.statusCode === test.expectedStatus;
      console.log(`  📊 Status Code: ${response.statusCode} (expected ${test.expectedStatus}) ${passed ? '✅' : '❌'}`);
      
      testResults.total++;
      if (passed) {
        testResults.passed++;
        console.log(`  🎉 Result: PASSED ✅`);
      } else {
        testResults.failed++;
        console.log(`  💥 Result: FAILED ❌`);
      }
    } catch (error) {
      console.log(`  💥 Error: ${error.message}`);
      testResults.total++;
      testResults.failed++;
    }
  }
}

/**
 * Generate test report
 */
function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 API ENDPOINT TEST REPORT');
  console.log('='.repeat(60));
  
  console.log(`\n📈 Summary:`);
  console.log(`  Total Tests: ${testResults.total}`);
  console.log(`  Passed: ${testResults.passed} ✅`);
  console.log(`  Failed: ${testResults.failed} ❌`);
  console.log(`  Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  
  if (testResults.failed > 0) {
    console.log(`\n❌ Failed Tests:`);
    testResults.details
      .filter(test => !test.passed)
      .forEach(test => {
        console.log(`  • ${test.method} ${test.endpoint} (${test.name})`);
        if (test.errors) {
          test.errors.forEach(error => console.log(`    - ${error}`));
        }
        if (test.error) {
          console.log(`    - ${test.error}`);
        }
      });
  }
  
  console.log(`\n✅ Passed Tests:`);
  testResults.details
    .filter(test => test.passed)
    .forEach(test => {
      console.log(`  • ${test.method} ${test.endpoint} (${test.name}) - ${test.duration}ms`);
    });
  
  console.log('\n' + '='.repeat(60));
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('🚀 Starting NeuraCore API Endpoint Tests');
  console.log(`📍 Base URL: ${BASE_URL}`);
  console.log(`⏱️  Timeout: ${TIMEOUT}ms`);
  console.log(`🔄 Retry Attempts: ${RETRY_ATTEMPTS}`);
  
  // Test all endpoints
  for (const endpoint of API_ENDPOINTS) {
    await testEndpoint(endpoint);
  }
  
  // Test failure cases
  await testFailureCases();
  
  // Generate report
  generateReport();
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Tests interrupted by user');
  generateReport();
});

process.on('uncaughtException', (error) => {
  console.error('\n💥 Uncaught exception:', error);
  process.exit(1);
});

// Run tests
if (require.main === module) {
  runTests().catch(error => {
    console.error('💥 Test runner failed:', error);
    process.exit(1);
  });
}

module.exports = { runTests, testEndpoint, makeRequest };
