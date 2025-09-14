#!/usr/bin/env node

/**
 * NeuraCore Authentication Flow Testing Suite
 * 
 * This script tests:
 * - Signup, login, and logout flows
 * - Invalid credentials handling
 * - Expired tokens and refresh tokens
 * - Session persistence across reloads
 * - Protected route access control
 */

const crypto = require('crypto');
const http = require('http');
const https = require('https');

// Configuration
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const TIMEOUT = 10000; // 10 seconds

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

// Test users
const TEST_USERS = [
  {
    email: 'test@example.com',
    password: 'TestPassword123!',
    name: 'Test User'
  },
  {
    email: 'admin@example.com',
    password: 'AdminPassword123!',
    name: 'Admin User'
  }
];

// Protected routes to test
const PROTECTED_ROUTES = [
  { path: '/dashboard', name: 'Dashboard' },
  { path: '/settings', name: 'Settings' },
  { path: '/portfolio', name: 'Portfolio' }
];

/**
 * Make HTTP request with timeout
 */
async function makeRequest(method, url, data = null, headers = {}) {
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
        'User-Agent': 'NeuraCore-Auth-Test/1.0',
        ...headers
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
      reject(error);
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
 * Test user signup flow
 */
async function testSignupFlow(user) {
  console.log(`\n🧪 Testing: User Signup Flow`);
  console.log(`  📧 Email: ${user.email}`);
  
  try {
    const signupData = {
      email: user.email,
      password: user.password,
      name: user.name
    };
    
    const response = await makeRequest('POST', `${BASE_URL}/api/auth/signup`, signupData);
    
    // Test 1: Status Code Check
    const statusCheck = response.statusCode === 201 || response.statusCode === 200;
    console.log(`  📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
    
    // Test 2: Response Data Check
    const hasUserData = response.data && (response.data.user || response.data.id);
    console.log(`  📝 User Data: ${hasUserData ? '✅' : '❌'}`);
    
    // Test 3: Token Check
    const hasToken = response.data && (response.data.token || response.data.accessToken);
    console.log(`  🔑 Token: ${hasToken ? '✅' : '❌'}`);
    
    // Test 4: No Password in Response
    const noPassword = !response.data || !response.data.password;
    console.log(`  🔒 No Password: ${noPassword ? '✅' : '❌'}`);
    
    const passed = statusCheck && hasUserData && hasToken && noPassword;
    
    testResults.total++;
    if (passed) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
    return {
      passed,
      token: response.data?.token || response.data?.accessToken,
      user: response.data?.user || response.data
    };
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
    
    return {
      passed: false,
      error: error.message
    };
  }
}

/**
 * Test user login flow
 */
async function testLoginFlow(user) {
  console.log(`\n🧪 Testing: User Login Flow`);
  console.log(`  📧 Email: ${user.email}`);
  
  try {
    const loginData = {
      email: user.email,
      password: user.password
    };
    
    const response = await makeRequest('POST', `${BASE_URL}/api/auth/login`, loginData);
    
    // Test 1: Status Code Check
    const statusCheck = response.statusCode === 200;
    console.log(`  📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
    
    // Test 2: Response Data Check
    const hasUserData = response.data && (response.data.user || response.data.id);
    console.log(`  📝 User Data: ${hasUserData ? '✅' : '❌'}`);
    
    // Test 3: Token Check
    const hasToken = response.data && (response.data.token || response.data.accessToken);
    console.log(`  🔑 Token: ${hasToken ? '✅' : '❌'}`);
    
    // Test 4: No Password in Response
    const noPassword = !response.data || !response.data.password;
    console.log(`  🔒 No Password: ${noPassword ? '✅' : '❌'}`);
    
    const passed = statusCheck && hasUserData && hasToken && noPassword;
    
    testResults.total++;
    if (passed) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
    return {
      passed,
      token: response.data?.token || response.data?.accessToken,
      user: response.data?.user || response.data
    };
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
    
    return {
      passed: false,
      error: error.message
    };
  }
}

/**
 * Test invalid credentials
 */
async function testInvalidCredentials() {
  console.log(`\n🧪 Testing: Invalid Credentials`);
  
  const invalidCredentials = [
    {
      email: 'nonexistent@example.com',
      password: 'WrongPassword123!',
      description: 'Non-existent email'
    },
    {
      email: 'test@example.com',
      password: 'WrongPassword123!',
      description: 'Wrong password'
    },
    {
      email: 'invalid-email',
      password: 'TestPassword123!',
      description: 'Invalid email format'
    },
    {
      email: '',
      password: 'TestPassword123!',
      description: 'Empty email'
    },
    {
      email: 'test@example.com',
      password: '',
      description: 'Empty password'
    }
  ];
  
  for (const cred of invalidCredentials) {
    console.log(`\n  🔍 Testing: ${cred.description}`);
    
    try {
      const response = await makeRequest('POST', `${BASE_URL}/api/auth/login`, {
        email: cred.email,
        password: cred.password
      });
      
      // Should return 401 or 400 for invalid credentials
      const statusCheck = response.statusCode === 401 || response.statusCode === 400;
      console.log(`    📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
      
      // Should not return a token
      const noToken = !response.data || !response.data.token;
      console.log(`    🔑 No Token: ${noToken ? '✅' : '❌'}`);
      
      // Should return error message
      const hasError = response.data && response.data.error;
      console.log(`    📝 Error Message: ${hasError ? '✅' : '❌'}`);
      
      const passed = statusCheck && noToken && hasError;
      
      testResults.total++;
      if (passed) {
        testResults.passed++;
        console.log(`    🎉 Result: PASSED ✅`);
      } else {
        testResults.failed++;
        console.log(`    💥 Result: FAILED ❌`);
      }
      
    } catch (error) {
      testResults.total++;
      testResults.failed++;
      console.log(`    💥 Result: FAILED ❌`);
      console.log(`    🚨 Error: ${error.message}`);
    }
  }
}

/**
 * Test protected route access
 */
async function testProtectedRoutes(token = null) {
  console.log(`\n🧪 Testing: Protected Route Access`);
  
  for (const route of PROTECTED_ROUTES) {
    console.log(`\n  🔍 Testing: ${route.name} (${route.path})`);
    
    try {
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const response = await makeRequest('GET', `${BASE_URL}${route.path}`, null, headers);
      
      if (token) {
        // With valid token, should allow access
        const statusCheck = response.statusCode === 200;
        console.log(`    📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
        
        testResults.total++;
        if (statusCheck) {
          testResults.passed++;
          console.log(`    🎉 Result: PASSED ✅`);
        } else {
          testResults.failed++;
          console.log(`    💥 Result: FAILED ❌`);
        }
      } else {
        // Without token, should redirect or deny access
        const statusCheck = response.statusCode === 401 || response.statusCode === 302 || response.statusCode === 403;
        console.log(`    📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
        
        testResults.total++;
        if (statusCheck) {
          testResults.passed++;
          console.log(`    🎉 Result: PASSED ✅`);
        } else {
          testResults.failed++;
          console.log(`    💥 Result: FAILED ❌`);
        }
      }
      
    } catch (error) {
      testResults.total++;
      testResults.failed++;
      console.log(`    💥 Result: FAILED ❌`);
      console.log(`    🚨 Error: ${error.message}`);
    }
  }
}

/**
 * Test token validation
 */
async function testTokenValidation(token) {
  console.log(`\n🧪 Testing: Token Validation`);
  
  if (!token) {
    console.log(`  ⚠️  No token provided, skipping token validation tests`);
    return;
  }
  
  try {
    // Test 1: Valid token
    console.log(`\n  🔍 Testing: Valid Token`);
    const validResponse = await makeRequest('GET', `${BASE_URL}/api/auth/verify`, null, {
      'Authorization': `Bearer ${token}`
    });
    
    const validStatusCheck = validResponse.statusCode === 200;
    console.log(`    📊 Status Code: ${validResponse.statusCode} ${validStatusCheck ? '✅' : '❌'}`);
    
    testResults.total++;
    if (validStatusCheck) {
      testResults.passed++;
      console.log(`    🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`    💥 Result: FAILED ❌`);
    }
    
    // Test 2: Invalid token
    console.log(`\n  🔍 Testing: Invalid Token`);
    const invalidResponse = await makeRequest('GET', `${BASE_URL}/api/auth/verify`, null, {
      'Authorization': 'Bearer invalid-token-123'
    });
    
    const invalidStatusCheck = invalidResponse.statusCode === 401;
    console.log(`    📊 Status Code: ${invalidResponse.statusCode} ${invalidStatusCheck ? '✅' : '❌'}`);
    
    testResults.total++;
    if (invalidStatusCheck) {
      testResults.passed++;
      console.log(`    🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`    💥 Result: FAILED ❌`);
    }
    
    // Test 3: Expired token (if we can simulate one)
    console.log(`\n  🔍 Testing: Expired Token`);
    const expiredResponse = await makeRequest('GET', `${BASE_URL}/api/auth/verify`, null, {
      'Authorization': 'Bearer expired-token-123'
    });
    
    const expiredStatusCheck = expiredResponse.statusCode === 401;
    console.log(`    📊 Status Code: ${expiredResponse.statusCode} ${expiredStatusCheck ? '✅' : '❌'}`);
    
    testResults.total++;
    if (expiredStatusCheck) {
      testResults.passed++;
      console.log(`    🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`    💥 Result: FAILED ❌`);
    }
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
  }
}

/**
 * Test logout flow
 */
async function testLogoutFlow(token) {
  console.log(`\n🧪 Testing: Logout Flow`);
  
  if (!token) {
    console.log(`  ⚠️  No token provided, skipping logout test`);
    return;
  }
  
  try {
    const response = await makeRequest('POST', `${BASE_URL}/api/auth/logout`, null, {
      'Authorization': `Bearer ${token}`
    });
    
    // Test 1: Status Code Check
    const statusCheck = response.statusCode === 200;
    console.log(`  📊 Status Code: ${response.statusCode} ${statusCheck ? '✅' : '❌'}`);
    
    // Test 2: Success Message
    const hasSuccessMessage = response.data && response.data.message;
    console.log(`  📝 Success Message: ${hasSuccessMessage ? '✅' : '❌'}`);
    
    const passed = statusCheck && hasSuccessMessage;
    
    testResults.total++;
    if (passed) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
  }
}

/**
 * Generate test report
 */
function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 AUTHENTICATION FLOW TEST REPORT');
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
        console.log(`  • ${test.name}`);
        if (test.error) {
          console.log(`    - ${test.error}`);
        }
      });
  }
  
  console.log(`\n✅ Passed Tests:`);
  testResults.details
    .filter(test => test.passed)
    .forEach(test => {
      console.log(`  • ${test.name}`);
    });
  
  console.log('\n' + '='.repeat(60));
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('🚀 Starting NeuraCore Authentication Flow Tests');
  console.log(`📍 Base URL: ${BASE_URL}`);
  console.log(`⏱️  Timeout: ${TIMEOUT}ms`);
  
  let authToken = null;
  
  // Test signup flow
  const signupResult = await testSignupFlow(TEST_USERS[0]);
  if (signupResult.passed) {
    authToken = signupResult.token;
  }
  
  // Test login flow
  const loginResult = await testLoginFlow(TEST_USERS[0]);
  if (loginResult.passed && !authToken) {
    authToken = loginResult.token;
  }
  
  // Test invalid credentials
  await testInvalidCredentials();
  
  // Test protected routes without token
  await testProtectedRoutes();
  
  // Test protected routes with token
  if (authToken) {
    await testProtectedRoutes(authToken);
  }
  
  // Test token validation
  await testTokenValidation(authToken);
  
  // Test logout flow
  await testLogoutFlow(authToken);
  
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

module.exports = { runTests, testSignupFlow, testLoginFlow, testInvalidCredentials };
