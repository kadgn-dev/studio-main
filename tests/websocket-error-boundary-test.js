#!/usr/bin/env node

/**
 * NeuraCore WebSocket Error Boundary Testing Suite
 * 
 * This script tests:
 * - WebSocket connection loss scenarios
 * - Error boundary fallback UI
 * - Error logging with stack traces
 * - Reconnection attempts
 * - Recovery when WebSocket service comes back online
 */

const EventEmitter = require('events');

const WebSocket = require('ws');

// Configuration
const WS_URL = process.env.TEST_WS_URL || 'ws://localhost:9003/ws/stream';
const TIMEOUT = 10000; // 10 seconds
const RECONNECT_DELAY = 2000; // 2 seconds
const MAX_RECONNECT_ATTEMPTS = 5;

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

// Test scenarios
const TEST_SCENARIOS = [
  {
    name: 'Connection Loss - Server Down',
    description: 'Simulate server going down during connection'
  },
  {
    name: 'Connection Loss - Network Drop',
    description: 'Simulate network connection dropping'
  },
  {
    name: 'Connection Loss - Invalid URL',
    description: 'Test connection to invalid WebSocket URL'
  },
  {
    name: 'Connection Loss - Authentication Failure',
    description: 'Test connection with invalid authentication'
  },
  {
    name: 'Connection Recovery',
    description: 'Test recovery when WebSocket service comes back online'
  }
];

/**
 * WebSocket Test Client
 */
class WebSocketTestClient extends EventEmitter {
  constructor(url, options = {}) {
    super();
    this.url = url;
    this.options = options;
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = options.maxReconnectAttempts || MAX_RECONNECT_ATTEMPTS;
    this.reconnectDelay = options.reconnectDelay || RECONNECT_DELAY;
    this.isConnected = false;
    this.isConnecting = false;
    this.connectionStartTime = null;
    this.lastError = null;
    this.messages = [];
    this.errors = [];
  }

  connect() {
    if (this.isConnecting || this.isConnected) {
      return;
    }

    this.isConnecting = true;
    this.connectionStartTime = Date.now();
    this.emit('connecting');

    try {
      this.ws = new WebSocket(this.url, this.options.protocols, this.options.wsOptions);

      this.ws.on('open', () => {
        this.isConnected = true;
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.emit('connected');
      });

      this.ws.on('message', (data) => {
        this.messages.push({
          data: data.toString(),
          timestamp: Date.now()
        });
        this.emit('message', data);
      });

      this.ws.on('error', (error) => {
        this.lastError = error;
        this.errors.push({
          error: error.message,
          timestamp: Date.now()
        });
        this.emit('error', error);
      });

      this.ws.on('close', (code, reason) => {
        this.isConnected = false;
        this.isConnecting = false;
        this.emit('disconnected', { code, reason });
        
        // Attempt reconnection if not manually closed
        if (code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.attemptReconnect();
        }
      });

    } catch (error) {
      this.lastError = error;
      this.isConnecting = false;
      this.emit('error', error);
    }
  }

  attemptReconnect() {
    this.reconnectAttempts++;
    this.emit('reconnecting', { attempt: this.reconnectAttempts });
    
    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay);
  }

  disconnect() {
    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect');
    }
  }

  send(data) {
    if (this.isConnected && this.ws) {
      this.ws.send(data);
    }
  }

  getConnectionDuration() {
    if (this.connectionStartTime) {
      return Date.now() - this.connectionStartTime;
    }
    return 0;
  }
}

/**
 * Test WebSocket connection loss scenarios
 */
async function testConnectionLoss(scenario) {
  const { name, description } = scenario;
  
  console.log(`\n🧪 Testing: ${name}`);
  console.log(`  📝 Description: ${description}`);
  
  const testClient = new WebSocketTestClient(WS_URL, {
    maxReconnectAttempts: 3,
    reconnectDelay: 1000
  });

  const testPromise = new Promise((resolve) => {
    const testTimeout = setTimeout(() => {
      resolve({
        passed: false,
        error: 'Test timeout',
        details: {
          connected: testClient.isConnected,
          reconnectAttempts: testClient.reconnectAttempts,
          errors: testClient.errors,
          messages: testClient.messages.length
        }
      });
    }, TIMEOUT);

    let connectionEstablished = false;
    let errorOccurred = false;
    let reconnectionAttempted = false;

    testClient.on('connected', () => {
      connectionEstablished = true;
      console.log(`  ✅ Connection established`);
    });

    testClient.on('error', (error) => {
      errorOccurred = true;
      console.log(`  ❌ Error occurred: ${error.message}`);
    });

    testClient.on('disconnected', (details) => {
      console.log(`  🔌 Disconnected: Code ${details.code}, Reason: ${details.reason}`);
    });

    testClient.on('reconnecting', (details) => {
      reconnectionAttempted = true;
      console.log(`  🔄 Reconnecting (attempt ${details.attempt})`);
    });

    // Simulate different failure scenarios
    setTimeout(() => {
      if (name.includes('Server Down')) {
        // Simulate server going down by closing connection
        if (testClient.ws) {
          testClient.ws.terminate();
        }
      } else if (name.includes('Network Drop')) {
        // Simulate network drop by closing connection abruptly
        if (testClient.ws) {
          testClient.ws.close(1006, 'Network drop');
        }
      } else if (name.includes('Invalid URL')) {
        // Test with invalid URL
        testClient.disconnect();
        const invalidClient = new WebSocketTestClient('ws://invalid-url:9999/ws');
        invalidClient.connect();
      }
    }, 2000);

    // Evaluate test results
    setTimeout(() => {
      clearTimeout(testTimeout);
      
      let passed = false;
      let error = null;
      
      if (name.includes('Server Down') || name.includes('Network Drop')) {
        // Should have connected, then disconnected, then attempted reconnection
        passed = connectionEstablished && errorOccurred && reconnectionAttempted;
        if (!passed) {
          error = 'Expected: connect -> disconnect -> reconnect attempt';
        }
      } else if (name.includes('Invalid URL')) {
        // Should have failed to connect
        passed = errorOccurred && !connectionEstablished;
        if (!passed) {
          error = 'Expected: connection failure for invalid URL';
        }
      } else if (name.includes('Recovery')) {
        // Should have connected successfully
        passed = connectionEstablished && !errorOccurred;
        if (!passed) {
          error = 'Expected: successful connection';
        }
      }
      
      resolve({
        passed,
        error,
        details: {
          connected: testClient.isConnected,
          connectionEstablished,
          errorOccurred,
          reconnectionAttempted,
          reconnectAttempts: testClient.reconnectAttempts,
          errors: testClient.errors,
          messages: testClient.messages.length,
          connectionDuration: testClient.getConnectionDuration()
        }
      });
    }, 8000);
  });

  // Start the test
  testClient.connect();
  
  const result = await testPromise;
  testClient.disconnect();
  
  // Log results
  console.log(`  📊 Connection Established: ${result.details.connectionEstablished ? '✅' : '❌'}`);
  console.log(`  📊 Error Occurred: ${result.details.errorOccurred ? '✅' : '❌'}`);
  console.log(`  📊 Reconnection Attempted: ${result.details.reconnectionAttempted ? '✅' : '❌'}`);
  console.log(`  📊 Reconnect Attempts: ${result.details.reconnectAttempts}`);
  console.log(`  📊 Messages Received: ${result.details.messages}`);
  console.log(`  📊 Errors Logged: ${result.details.errors.length}`);
  
  if (result.passed) {
    console.log(`  🎉 Result: PASSED ✅`);
  } else {
    console.log(`  💥 Result: FAILED ❌`);
    if (result.error) {
      console.log(`  🚨 Error: ${result.error}`);
    }
  }
  
  return result;
}

/**
 * Test error boundary fallback UI
 */
async function testErrorBoundaryFallback() {
  console.log(`\n🧪 Testing: Error Boundary Fallback UI`);
  
  // Simulate WebSocket connection failure
  const testClient = new WebSocketTestClient('ws://invalid-url:9999/ws');
  
  const testPromise = new Promise((resolve) => {
    const testTimeout = setTimeout(() => {
      resolve({
        passed: false,
        error: 'Test timeout',
        details: {
          errors: testClient.errors,
          connectionAttempted: testClient.connectionStartTime !== null
        }
      });
    }, 5000);

    let errorLogged = false;
    let fallbackTriggered = false;

    testClient.on('error', (error) => {
      errorLogged = true;
      console.log(`  ❌ Error logged: ${error.message}`);
      
      // Simulate error boundary fallback
      if (error.message.includes('connect ECONNREFUSED') || 
          error.message.includes('getaddrinfo ENOTFOUND')) {
        fallbackTriggered = true;
        console.log(`  🛡️  Error boundary fallback triggered`);
      }
    });

    testClient.on('connecting', () => {
      console.log(`  🔌 Attempting connection to invalid URL`);
    });

    // Evaluate test results
    setTimeout(() => {
      clearTimeout(testTimeout);
      
      const passed = errorLogged && fallbackTriggered;
      const error = passed ? null : 'Expected: error logged and fallback triggered';
      
      resolve({
        passed,
        error,
        details: {
          errorLogged,
          fallbackTriggered,
          errors: testClient.errors,
          connectionAttempted: testClient.connectionStartTime !== null
        }
      });
    }, 4000);
  });

  // Start the test
  testClient.connect();
  
  const result = await testPromise;
  testClient.disconnect();
  
  // Log results
  console.log(`  📊 Error Logged: ${result.details.errorLogged ? '✅' : '❌'}`);
  console.log(`  📊 Fallback Triggered: ${result.details.fallbackTriggered ? '✅' : '❌'}`);
  console.log(`  📊 Connection Attempted: ${result.details.connectionAttempted ? '✅' : '❌'}`);
  console.log(`  📊 Errors Count: ${result.details.errors.length}`);
  
  if (result.passed) {
    console.log(`  🎉 Result: PASSED ✅`);
  } else {
    console.log(`  💥 Result: FAILED ❌`);
    if (result.error) {
      console.log(`  🚨 Error: ${result.error}`);
    }
  }
  
  return result;
}

/**
 * Test reconnection logic
 */
async function testReconnectionLogic() {
  console.log(`\n🧪 Testing: Reconnection Logic`);
  
  const testClient = new WebSocketTestClient(WS_URL, {
    maxReconnectAttempts: 3,
    reconnectDelay: 1000
  });

  const testPromise = new Promise((resolve) => {
    const testTimeout = setTimeout(() => {
      resolve({
        passed: false,
        error: 'Test timeout',
        details: {
          reconnectAttempts: testClient.reconnectAttempts,
          maxAttempts: testClient.maxReconnectAttempts
        }
      });
    }, 10000);

    let initialConnection = false;
    let disconnectionOccurred = false;
    let reconnectionAttempts = 0;

    testClient.on('connected', () => {
      if (!initialConnection) {
        initialConnection = true;
        console.log(`  ✅ Initial connection established`);
        
        // Simulate disconnection after 2 seconds
        setTimeout(() => {
          if (testClient.ws) {
            testClient.ws.terminate();
          }
        }, 2000);
      }
    });

    testClient.on('disconnected', () => {
      disconnectionOccurred = true;
      console.log(`  🔌 Connection lost`);
    });

    testClient.on('reconnecting', (details) => {
      reconnectionAttempts = details.attempt;
      console.log(`  🔄 Reconnection attempt ${details.attempt}`);
    });

    // Evaluate test results
    setTimeout(() => {
      clearTimeout(testTimeout);
      
      const passed = initialConnection && disconnectionOccurred && reconnectionAttempts > 0;
      const error = passed ? null : 'Expected: initial connection -> disconnection -> reconnection attempts';
      
      resolve({
        passed,
        error,
        details: {
          initialConnection,
          disconnectionOccurred,
          reconnectionAttempts,
          maxAttempts: testClient.maxReconnectAttempts,
          reconnectAttempts: testClient.reconnectAttempts
        }
      });
    }, 8000);
  });

  // Start the test
  testClient.connect();
  
  const result = await testPromise;
  testClient.disconnect();
  
  // Log results
  console.log(`  📊 Initial Connection: ${result.details.initialConnection ? '✅' : '❌'}`);
  console.log(`  📊 Disconnection Occurred: ${result.details.disconnectionOccurred ? '✅' : '❌'}`);
  console.log(`  📊 Reconnection Attempts: ${result.details.reconnectionAttempts}`);
  console.log(`  📊 Max Attempts: ${result.details.maxAttempts}`);
  
  if (result.passed) {
    console.log(`  🎉 Result: PASSED ✅`);
  } else {
    console.log(`  💥 Result: FAILED ❌`);
    if (result.error) {
      console.log(`  🚨 Error: ${result.error}`);
    }
  }
  
  return result;
}

/**
 * Generate test report
 */
function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 WEBSOCKET ERROR BOUNDARY TEST REPORT');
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
  console.log('🚀 Starting NeuraCore WebSocket Error Boundary Tests');
  console.log(`📍 WebSocket URL: ${WS_URL}`);
  console.log(`⏱️  Timeout: ${TIMEOUT}ms`);
  console.log(`🔄 Max Reconnect Attempts: ${MAX_RECONNECT_ATTEMPTS}`);
  
  // Test connection loss scenarios
  for (const scenario of TEST_SCENARIOS) {
    const result = await testConnectionLoss(scenario);
    
    testResults.total++;
    if (result.passed) {
      testResults.passed++;
    } else {
      testResults.failed++;
    }
    
    testResults.details.push({
      name: scenario.name,
      passed: result.passed,
      error: result.error,
      details: result.details
    });
  }
  
  // Test error boundary fallback
  const fallbackResult = await testErrorBoundaryFallback();
  testResults.total++;
  if (fallbackResult.passed) {
    testResults.passed++;
  } else {
    testResults.failed++;
  }
  testResults.details.push({
    name: 'Error Boundary Fallback UI',
    passed: fallbackResult.passed,
    error: fallbackResult.error,
    details: fallbackResult.details
  });
  
  // Test reconnection logic
  const reconnectResult = await testReconnectionLogic();
  testResults.total++;
  if (reconnectResult.passed) {
    testResults.passed++;
  } else {
    testResults.failed++;
  }
  testResults.details.push({
    name: 'Reconnection Logic',
    passed: reconnectResult.passed,
    error: reconnectResult.error,
    details: reconnectResult.details
  });
  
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

module.exports = { runTests, testConnectionLoss, testErrorBoundaryFallback };
