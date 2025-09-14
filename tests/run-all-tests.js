#!/usr/bin/env node

/**
 * NeuraCore Master Test Runner
 * 
 * This script orchestrates all system verification tests:
 * 1. API Endpoint Testing
 * 2. Static Page Verification
 * 3. WebSocket Error Boundary Handling
 * 4. Authentication Flow Testing
 * 5. Environment Variable Audit
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const TEST_BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const TEST_WS_URL = process.env.TEST_WS_URL || 'ws://localhost:9003/ws/stream';
const TIMEOUT = 300000; // 5 minutes total timeout

// Test suites
const TEST_SUITES = [
  {
    name: 'API Endpoint Testing',
    script: 'api-endpoint-tests.js',
    description: 'Tests all API endpoints for 200 responses, schema validation, and error handling',
    timeout: 60000 // 1 minute
  },
  {
    name: 'Static Page Verification',
    script: 'static-page-verification.js',
    description: 'Verifies static assets, page performance, and build artifacts',
    timeout: 60000 // 1 minute
  },
  {
    name: 'WebSocket Error Boundary Testing',
    script: 'websocket-error-boundary-test.js',
    description: 'Tests WebSocket connection loss, error boundaries, and reconnection',
    timeout: 60000 // 1 minute
  },
  {
    name: 'Authentication Flow Testing',
    script: 'auth-flow-test.js',
    description: 'Tests signup, login, logout, and protected route access',
    timeout: 60000 // 1 minute
  },
  {
    name: 'Environment Variable Audit',
    script: 'env-variable-audit.js',
    description: 'Audits environment variables, security, and configuration',
    timeout: 30000 // 30 seconds
  }
];

// Test results tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  details: [],
  startTime: Date.now(),
  endTime: null
};

/**
 * Run a single test suite
 */
async function runTestSuite(suite) {
  return new Promise((resolve) => {
    console.log(`\n🚀 Starting: ${suite.name}`);
    console.log(`📝 Description: ${suite.description}`);
    console.log(`⏱️  Timeout: ${suite.timeout}ms`);
    
    const scriptPath = path.join(__dirname, suite.script);
    
    if (!fs.existsSync(scriptPath)) {
      console.log(`❌ Test script not found: ${scriptPath}`);
      resolve({
        name: suite.name,
        passed: false,
        error: 'Test script not found',
        duration: 0
      });
      return;
    }
    
    const startTime = Date.now();
    
    // Set environment variables for the test
    const env = {
      ...process.env,
      TEST_BASE_URL: TEST_BASE_URL,
      TEST_WS_URL: TEST_WS_URL,
      NODE_ENV: process.env.NODE_ENV || 'test'
    };
    
    const child = spawn('node', [scriptPath], {
      env: env,
      stdio: 'inherit',
      cwd: __dirname
    });
    
    const timeoutId = setTimeout(() => {
      child.kill('SIGTERM');
      console.log(`⏰ Test suite timed out after ${suite.timeout}ms`);
    }, suite.timeout);
    
    child.on('close', (code) => {
      clearTimeout(timeoutId);
      const duration = Date.now() - startTime;
      
      const passed = code === 0;
      console.log(`\n${passed ? '✅' : '❌'} ${suite.name} ${passed ? 'PASSED' : 'FAILED'} (${duration}ms)`);
      
      resolve({
        name: suite.name,
        passed: passed,
        error: passed ? null : `Exit code: ${code}`,
        duration: duration,
        exitCode: code
      });
    });
    
    child.on('error', (error) => {
      clearTimeout(timeoutId);
      const duration = Date.now() - startTime;
      
      console.log(`\n❌ ${suite.name} FAILED with error: ${error.message}`);
      
      resolve({
        name: suite.name,
        passed: false,
        error: error.message,
        duration: duration
      });
    });
  });
}

/**
 * Check if the application is running
 */
async function checkApplicationStatus() {
  console.log('🔍 Checking application status...');
  
  try {
    const http = require('http');
    const url = new URL(TEST_BASE_URL);
    
    return new Promise((resolve) => {
      const req = http.request({
        hostname: url.hostname,
        port: url.port || 80,
        path: '/',
        method: 'GET',
        timeout: 5000
      }, (res) => {
        console.log(`✅ Application is running at ${TEST_BASE_URL} (Status: ${res.statusCode})`);
        resolve(true);
      });
      
      req.on('error', (error) => {
        console.log(`❌ Application is not running at ${TEST_BASE_URL}: ${error.message}`);
        resolve(false);
      });
      
      req.on('timeout', () => {
        console.log(`⏰ Application check timed out`);
        resolve(false);
      });
      
      req.end();
    });
  } catch (error) {
    console.log(`❌ Error checking application status: ${error.message}`);
    return false;
  }
}

/**
 * Generate comprehensive test report
 */
function generateReport() {
  testResults.endTime = Date.now();
  const totalDuration = testResults.endTime - testResults.startTime;
  
  console.log('\n' + '='.repeat(80));
  console.log('📊 NEURACORE SYSTEM VERIFICATION REPORT');
  console.log('='.repeat(80));
  
  console.log(`\n📈 Overall Summary:`);
  console.log(`  Total Test Suites: ${testResults.total}`);
  console.log(`  Passed: ${testResults.passed} ✅`);
  console.log(`  Failed: ${testResults.failed} ❌`);
  console.log(`  Skipped: ${testResults.skipped} ⏭️`);
  console.log(`  Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  console.log(`  Total Duration: ${(totalDuration / 1000).toFixed(2)}s`);
  
  console.log(`\n📋 Test Suite Results:`);
  testResults.details.forEach((suite, index) => {
    const status = suite.passed ? '✅ PASSED' : '❌ FAILED';
    const duration = (suite.duration / 1000).toFixed(2);
    console.log(`  ${index + 1}. ${suite.name}: ${status} (${duration}s)`);
    
    if (!suite.passed && suite.error) {
      console.log(`     Error: ${suite.error}`);
    }
  });
  
  if (testResults.failed > 0) {
    console.log(`\n❌ Failed Test Suites:`);
    testResults.details
      .filter(suite => !suite.passed)
      .forEach(suite => {
        console.log(`  • ${suite.name}`);
        if (suite.error) {
          console.log(`    - ${suite.error}`);
        }
      });
  }
  
  console.log(`\n✅ Passed Test Suites:`);
  testResults.details
    .filter(suite => suite.passed)
    .forEach(suite => {
      console.log(`  • ${suite.name} (${(suite.duration / 1000).toFixed(2)}s)`);
    });
  
  // Recommendations
  console.log(`\n💡 Recommendations:`);
  if (testResults.failed === 0) {
    console.log(`  🎉 All tests passed! Your system is ready for production.`);
  } else {
    console.log(`  🔧 Fix the failed test suites before deploying to production.`);
    console.log(`  📚 Check the individual test logs for detailed error information.`);
    console.log(`  🚀 Re-run tests after fixing issues to ensure everything works.`);
  }
  
  console.log('\n' + '='.repeat(80));
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

/**
 * Main test runner
 */
async function runAllTests() {
  console.log('🚀 Starting NeuraCore System Verification');
  console.log(`📍 Test Base URL: ${TEST_BASE_URL}`);
  console.log(`🔌 WebSocket URL: ${TEST_WS_URL}`);
  console.log(`⏱️  Total Timeout: ${TIMEOUT}ms`);
  console.log(`📅 Start Time: ${new Date().toISOString()}`);
  
  // Check if application is running
  const appRunning = await checkApplicationStatus();
  if (!appRunning) {
    console.log('\n⚠️  Application is not running. Some tests may fail.');
    console.log('💡 Start the application with: npm run dev');
  }
  
  // Run all test suites
  for (const suite of TEST_SUITES) {
    testResults.total++;
    
    try {
      const result = await runTestSuite(suite);
      
      if (result.passed) {
        testResults.passed++;
      } else {
        testResults.failed++;
      }
      
      testResults.details.push(result);
      
    } catch (error) {
      testResults.failed++;
      testResults.details.push({
        name: suite.name,
        passed: false,
        error: error.message,
        duration: 0
      });
    }
  }
  
  // Generate final report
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

// Run all tests
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('💥 Test runner failed:', error);
    process.exit(1);
  });
}

module.exports = { runAllTests, runTestSuite, checkApplicationStatus };
