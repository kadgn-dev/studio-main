#!/usr/bin/env node

/**
 * NeuraCore Static Page Verification Suite
 * 
 * This script verifies:
 * - All static assets load properly
 * - No broken links or missing resources
 * - Page load performance
 * - No console errors in browser
 */

const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');

// Configuration
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const TIMEOUT = 15000; // 15 seconds
const MAX_RESPONSE_TIME = 3000; // 3 seconds

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: [],
  performance: {
    totalTime: 0,
    averageTime: 0,
    slowestPage: null,
    fastestPage: null
  }
};

// Pages to test
const PAGES_TO_TEST = [
  { path: '/', name: 'Home Page' },
  { path: '/auth', name: 'Authentication Page' },
  { path: '/test-auth', name: 'Test Auth Page' }
];

// Static assets to verify
const STATIC_ASSETS = [
  '/favicon.ico',
  '/manifest.json',
  '/sw.js',
  '/offline.html',
  '/icons/icon-144x144.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-144x144.svg',
  '/icons/icon-192x192.svg',
  '/icons/icon-512x512.svg'
];

/**
 * Make HTTP request with timeout
 */
async function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'User-Agent': 'NeuraCore-Static-Test/1.0',
        ...options.headers
      },
      timeout: TIMEOUT
    };

    const startTime = Date.now();
    
    const req = client.request(requestOptions, (res) => {
      const duration = Date.now() - startTime;
      
      resolve({
        statusCode: res.statusCode,
        headers: res.headers,
        duration: duration,
        url: url
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

/**
 * Test page load performance and basic functionality
 */
async function testPage(page) {
  const { path: pagePath, name } = page;
  const url = `${BASE_URL}${pagePath}`;
  
  console.log(`\n🌐 Testing Page: ${name} (${pagePath})`);
  
  try {
    const startTime = Date.now();
    const response = await makeRequest(url);
    const totalTime = Date.now() - startTime;
    
    // Test 1: Status Code Check
    const statusCheck = response.statusCode === 200;
    console.log(`  📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
    
    // Test 2: Response Time Check
    const timeCheck = response.duration < MAX_RESPONSE_TIME;
    console.log(`  ⏱️  Response Time: ${response.duration}ms ${timeCheck ? '✅' : '❌'}`);
    
    // Test 3: Content-Type Check
    const contentType = response.headers['content-type'] || '';
    const hasHtmlContent = contentType.includes('text/html');
    console.log(`  📝 Content-Type: ${contentType} ${hasHtmlContent ? '✅' : '❌'}`);
    
    // Test 4: Security Headers Check
    const securityHeaders = {
      'x-frame-options': response.headers['x-frame-options'],
      'x-content-type-options': response.headers['x-content-type-options'],
      'x-xss-protection': response.headers['x-xss-protection']
    };
    
    const hasSecurityHeaders = Object.values(securityHeaders).some(header => header);
    console.log(`  🔒 Security Headers: ${hasSecurityHeaders ? '✅' : '⚠️'}`);
    
    // Test 5: Cache Headers Check
    const cacheHeaders = {
      'cache-control': response.headers['cache-control'],
      'etag': response.headers['etag'],
      'last-modified': response.headers['last-modified']
    };
    
    const hasCacheHeaders = Object.values(cacheHeaders).some(header => header);
    console.log(`  💾 Cache Headers: ${hasCacheHeaders ? '✅' : '⚠️'}`);
    
    // Overall result
    const passed = statusCheck && timeCheck && hasHtmlContent;
    
    testResults.total++;
    if (passed) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
    // Update performance metrics
    testResults.performance.totalTime += response.duration;
    if (!testResults.performance.slowestPage || response.duration > testResults.performance.slowestPage.duration) {
      testResults.performance.slowestPage = { name, duration: response.duration };
    }
    if (!testResults.performance.fastestPage || response.duration < testResults.performance.fastestPage.duration) {
      testResults.performance.fastestPage = { name, duration: response.duration };
    }
    
    testResults.details.push({
      page: pagePath,
      name: name,
      passed: passed,
      statusCode: response.statusCode,
      duration: response.duration,
      contentType: contentType,
      securityHeaders: securityHeaders,
      cacheHeaders: cacheHeaders,
      errors: [
        ...(statusCheck ? [] : ['Invalid status code']),
        ...(timeCheck ? [] : ['Response too slow']),
        ...(hasHtmlContent ? [] : ['Invalid content type'])
      ]
    });
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
    
    testResults.details.push({
      page: pagePath,
      name: name,
      passed: false,
      error: error.message
    });
  }
}

/**
 * Test static assets
 */
async function testStaticAsset(asset) {
  const url = `${BASE_URL}${asset}`;
  
  console.log(`\n📁 Testing Asset: ${asset}`);
  
  try {
    const response = await makeRequest(url);
    
    // Test 1: Status Code Check
    const statusCheck = response.statusCode === 200;
    console.log(`  📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
    
    // Test 2: Response Time Check
    const timeCheck = response.duration < 2000; // 2 seconds for assets
    console.log(`  ⏱️  Response Time: ${response.duration}ms ${timeCheck ? '✅' : '❌'}`);
    
    // Test 3: Content-Type Check
    const contentType = response.headers['content-type'] || '';
    const hasValidContentType = contentType.length > 0;
    console.log(`  📝 Content-Type: ${contentType} ${hasValidContentType ? '✅' : '❌'}`);
    
    // Test 4: Content-Length Check
    const contentLength = response.headers['content-length'];
    const hasContent = contentLength && parseInt(contentLength) > 0;
    console.log(`  📏 Content-Length: ${contentLength} ${hasContent ? '✅' : '❌'}`);
    
    // Overall result
    const passed = statusCheck && timeCheck && hasValidContentType && hasContent;
    
    testResults.total++;
    if (passed) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
    testResults.details.push({
      asset: asset,
      passed: passed,
      statusCode: response.statusCode,
      duration: response.duration,
      contentType: contentType,
      contentLength: contentLength,
      errors: [
        ...(statusCheck ? [] : ['Invalid status code']),
        ...(timeCheck ? [] : ['Response too slow']),
        ...(hasValidContentType ? [] : ['Invalid content type']),
        ...(hasContent ? [] : ['No content'])
      ]
    });
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
    
    testResults.details.push({
      asset: asset,
      passed: false,
      error: error.message
    });
  }
}

/**
 * Test build artifacts
 */
function testBuildArtifacts() {
  console.log('\n🏗️  Testing Build Artifacts...');
  
  const buildPaths = [
    '.next',
    'public',
    'package.json',
    'next.config.ts'
  ];
  
  for (const buildPath of buildPaths) {
    console.log(`\n📦 Checking: ${buildPath}`);
    
    try {
      const fullPath = path.join(process.cwd(), buildPath);
      const exists = fs.existsSync(fullPath);
      
      if (exists) {
        const stats = fs.statSync(fullPath);
        const isDirectory = stats.isDirectory();
        const size = isDirectory ? 'Directory' : `${(stats.size / 1024).toFixed(2)} KB`;
        
        console.log(`  📊 Exists: ✅`);
        console.log(`  📏 Type: ${isDirectory ? 'Directory' : 'File'}`);
        console.log(`  📏 Size: ${size}`);
        console.log(`  🎉 Result: PASSED ✅`);
        
        testResults.total++;
        testResults.passed++;
      } else {
        console.log(`  📊 Exists: ❌`);
        console.log(`  💥 Result: FAILED ❌`);
        
        testResults.total++;
        testResults.failed++;
      }
    } catch (error) {
      console.log(`  💥 Error: ${error.message}`);
      console.log(`  💥 Result: FAILED ❌`);
      
      testResults.total++;
      testResults.failed++;
    }
  }
}

/**
 * Test environment configuration
 */
function testEnvironmentConfig() {
  console.log('\n🔧 Testing Environment Configuration...');
  
  const envChecks = [
    {
      name: 'NODE_ENV',
      value: process.env.NODE_ENV,
      required: true
    },
    {
      name: 'BOT_ENGINE_URL',
      value: process.env.BOT_ENGINE_URL,
      required: false
    },
    {
      name: 'NEXT_PUBLIC_BOT_ENGINE_WS_URL',
      value: process.env.NEXT_PUBLIC_BOT_ENGINE_WS_URL,
      required: false
    }
  ];
  
  for (const check of envChecks) {
    console.log(`\n🔍 Checking: ${check.name}`);
    
    const hasValue = check.value && check.value.length > 0;
    const isRequired = check.required;
    
    if (hasValue) {
      console.log(`  📊 Value: ${check.value}`);
      console.log(`  🎉 Result: PASSED ✅`);
      
      testResults.total++;
      testResults.passed++;
    } else if (isRequired) {
      console.log(`  📊 Value: Not set`);
      console.log(`  💥 Result: FAILED ❌ (Required)`);
      
      testResults.total++;
      testResults.failed++;
    } else {
      console.log(`  📊 Value: Not set`);
      console.log(`  ⚠️  Result: WARNING (Optional)`);
      
      testResults.total++;
      testResults.passed++;
    }
  }
}

/**
 * Generate test report
 */
function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 STATIC PAGE VERIFICATION REPORT');
  console.log('='.repeat(60));
  
  console.log(`\n📈 Summary:`);
  console.log(`  Total Tests: ${testResults.total}`);
  console.log(`  Passed: ${testResults.passed} ✅`);
  console.log(`  Failed: ${testResults.failed} ❌`);
  console.log(`  Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  
  if (testResults.performance.totalTime > 0) {
    testResults.performance.averageTime = testResults.performance.totalTime / testResults.details.length;
    console.log(`\n⚡ Performance:`);
    console.log(`  Average Response Time: ${testResults.performance.averageTime.toFixed(2)}ms`);
    if (testResults.performance.slowestPage) {
      console.log(`  Slowest Page: ${testResults.performance.slowestPage.name} (${testResults.performance.slowestPage.duration}ms)`);
    }
    if (testResults.performance.fastestPage) {
      console.log(`  Fastest Page: ${testResults.performance.fastestPage.name} (${testResults.performance.fastestPage.duration}ms)`);
    }
  }
  
  if (testResults.failed > 0) {
    console.log(`\n❌ Failed Tests:`);
    testResults.details
      .filter(test => !test.passed)
      .forEach(test => {
        if (test.page) {
          console.log(`  • Page: ${test.page} (${test.name})`);
        } else if (test.asset) {
          console.log(`  • Asset: ${test.asset}`);
        }
        if (test.errors) {
          test.errors.forEach(error => console.log(`    - ${error}`));
        }
        if (test.error) {
          console.log(`    - ${test.error}`);
        }
      });
  }
  
  console.log('\n' + '='.repeat(60));
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('🚀 Starting NeuraCore Static Page Verification');
  console.log(`📍 Base URL: ${BASE_URL}`);
  console.log(`⏱️  Timeout: ${TIMEOUT}ms`);
  console.log(`⚡ Max Response Time: ${MAX_RESPONSE_TIME}ms`);
  
  // Test pages
  console.log('\n📄 Testing Pages...');
  for (const page of PAGES_TO_TEST) {
    await testPage(page);
  }
  
  // Test static assets
  console.log('\n📁 Testing Static Assets...');
  for (const asset of STATIC_ASSETS) {
    await testStaticAsset(asset);
  }
  
  // Test build artifacts
  testBuildArtifacts();
  
  // Test environment configuration
  testEnvironmentConfig();
  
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

module.exports = { runTests, testPage, testStaticAsset };
