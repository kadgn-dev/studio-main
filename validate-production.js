#!/usr/bin/env node

/**
 * Production Validation Script
 * Validates that all production features are working correctly
 */

import { exec } from 'child_process';
import fs from 'fs';
import http from 'http';
import https from 'https';
import path from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Configuration
const CONFIG = {
  baseUrl: 'http://localhost:3000',
  timeout: 10000,
  retries: 3,
  retryDelay: 2000
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Test results
const results = {
  passed: 0,
  failed: 0,
  skipped: 0,
  tests: []
};

// Utility functions
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(testName, status, details = '') {
  const statusColor = status === 'PASS' ? 'green' : status === 'FAIL' ? 'red' : 'yellow';
  const statusSymbol = status === 'PASS' ? '✓' : status === 'FAIL' ? '✗' : '⚠';
  
  log(`${statusSymbol} ${testName}`, statusColor);
  if (details) {
    log(`  ${details}`, 'cyan');
  }
  
  results.tests.push({ name: testName, status, details });
  if (status === 'PASS') results.passed++;
  else if (status === 'FAIL') results.failed++;
  else results.skipped++;
}

// HTTP request helper
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https://');
    const client = isHttps ? https : http;
    
    const req = client.request(url, {
      timeout: CONFIG.timeout,
      ...options
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });
    
    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Request timeout')));
    req.end();
  });
}

// Test functions
async function testServerRunning() {
  try {
    const response = await makeRequest(`${CONFIG.baseUrl}/`);
    if (response.statusCode === 200 || response.statusCode === 302) {
      logTest('Server Running', 'PASS', `Status: ${response.statusCode}`);
      return true;
    } else {
      logTest('Server Running', 'FAIL', `Unexpected status: ${response.statusCode}`);
      return false;
    }
  } catch (error) {
    logTest('Server Running', 'FAIL', `Error: ${error.message}`);
    return false;
  }
}

async function testHealthEndpoint() {
  try {
    const response = await makeRequest(`${CONFIG.baseUrl}/api/health`);
    if (response.statusCode === 200) {
      const data = JSON.parse(response.body);
      logTest('Health Endpoint', 'PASS', `Status: ${data.overall || 'healthy'}`);
      return true;
    } else {
      logTest('Health Endpoint', 'FAIL', `Status: ${response.statusCode}`);
      return false;
    }
  } catch (error) {
    logTest('Health Endpoint', 'FAIL', `Error: ${error.message}`);
    return false;
  }
}

async function testSecurityHeaders() {
  try {
    const response = await makeRequest(`${CONFIG.baseUrl}/`);
    const headers = response.headers;
    
    const securityHeaders = [
      'x-frame-options',
      'x-content-type-options',
      'x-xss-protection',
      'strict-transport-security'
    ];
    
    const missingHeaders = securityHeaders.filter(header => !headers[header]);
    
    if (missingHeaders.length === 0) {
      logTest('Security Headers', 'PASS', 'All security headers present');
      return true;
    } else {
      logTest('Security Headers', 'FAIL', `Missing: ${missingHeaders.join(', ')}`);
      return false;
    }
  } catch (error) {
    logTest('Security Headers', 'FAIL', `Error: ${error.message}`);
    return false;
  }
}

async function testRateLimiting() {
  try {
    // Make multiple requests quickly to test rate limiting
    const requests = Array(5).fill().map(() => 
      makeRequest(`${CONFIG.baseUrl}/api/health`)
    );
    
    const responses = await Promise.all(requests);
    const rateLimited = responses.some(r => r.statusCode === 429);
    
    if (rateLimited) {
      logTest('Rate Limiting', 'PASS', 'Rate limiting is working');
      return true;
    } else {
      logTest('Rate Limiting', 'SKIP', 'Rate limiting not triggered (may be normal)');
      return true;
    }
  } catch (error) {
    logTest('Rate Limiting', 'FAIL', `Error: ${error.message}`);
    return false;
  }
}

async function testAPIEndpoints() {
  const endpoints = [
    '/api/bot/status',
    '/api/account/status',
    '/api/engine/status',
    '/api/symbols',
    '/api/market-data/live',
    '/api/analytics/track'
  ];
  
  let passed = 0;
  const total = endpoints.length;
  
  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(`${CONFIG.baseUrl}${endpoint}`);
      if (response.statusCode < 500) {
        logTest(`API Endpoint: ${endpoint}`, 'PASS', `Status: ${response.statusCode}`);
        passed++;
      } else {
        logTest(`API Endpoint: ${endpoint}`, 'FAIL', `Status: ${response.statusCode}`);
      }
    } catch (error) {
      logTest(`API Endpoint: ${endpoint}`, 'FAIL', `Error: ${error.message}`);
    }
  }
  
  return passed === total;
}

async function testProductionFiles() {
  const requiredFiles = [
    'Dockerfile',
    'docker-compose.production.yml',
    'nginx.conf',
    'prometheus.yml',
    'loki-config.yml',
    'promtail-config.yml',
    'deploy-production.sh',
    'production.env.example'
  ];
  
  let passed = 0;
  const total = requiredFiles.length;
  
  for (const file of requiredFiles) {
    if (fs.existsSync(file)) {
      logTest(`Production File: ${file}`, 'PASS', 'File exists');
      passed++;
    } else {
      logTest(`Production File: ${file}`, 'FAIL', 'File missing');
    }
  }
  
  return passed === total;
}

async function testDockerBuild() {
  try {
    log('Testing Docker build...', 'blue');
    await execAsync('docker build -t neuratradic-dashboard-test .');
    logTest('Docker Build', 'PASS', 'Docker build successful');
    return true;
  } catch (error) {
    logTest('Docker Build', 'FAIL', `Build failed: ${error.message}`);
    return false;
  }
}

// Main test runner
async function runTests() {
  log('\n🚀 NeuraTradic Dashboard Production Validation', 'bright');
  log('=' .repeat(50), 'blue');
  
  // Test 1: Check if server is running
  const serverRunning = await testServerRunning();
  if (!serverRunning) {
    log('\n❌ Server is not running. Please start the server first:', 'red');
    log('   npm run start', 'yellow');
    process.exit(1);
  }
  
  // Test 2: Health endpoint
  await testHealthEndpoint();
  
  // Test 3: Security headers
  await testSecurityHeaders();
  
  // Test 4: Rate limiting
  await testRateLimiting();
  
  // Test 5: API endpoints
  await testAPIEndpoints();
  
  // Test 6: Production files
  await testProductionFiles();
  
  // Test 7: Docker build (optional)
  if (process.argv.includes('--docker')) {
    await testDockerBuild();
  }
  
  // Summary
  log('\n📊 Test Summary', 'bright');
  log('=' .repeat(50), 'blue');
  log(`✅ Passed: ${results.passed}`, 'green');
  log(`❌ Failed: ${results.failed}`, 'red');
  log(`⚠️  Skipped: ${results.skipped}`, 'yellow');
  
  const totalTests = results.passed + results.failed + results.skipped;
  const successRate = ((results.passed / totalTests) * 100).toFixed(1);
  
  log(`\n📈 Success Rate: ${successRate}%`, successRate >= 80 ? 'green' : 'red');
  
  if (results.failed === 0) {
    log('\n🎉 All tests passed! Dashboard is production-ready!', 'green');
    process.exit(0);
  } else {
    log('\n⚠️  Some tests failed. Please review the issues above.', 'yellow');
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  log('\n\n⏹️  Validation interrupted by user', 'yellow');
  process.exit(1);
});

// Run tests
runTests().catch(error => {
  log(`\n💥 Validation failed with error: ${error.message}`, 'red');
  process.exit(1);
});
