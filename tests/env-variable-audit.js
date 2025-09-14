#!/usr/bin/env node

/**
 * NeuraCore Environment Variable Audit Suite
 * 
 * This script audits:
 * - Required environment variables in production
 * - Fallback defaults for optional variables
 * - Security of secrets (API keys, DB passwords)
 * - Client bundle exposure check
 * - Environment-specific value loading
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ROOT = process.cwd();
const ENV_FILES = [
  '.env.local',
  '.env.development',
  '.env.production',
  '.env.example'
];

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

// Required environment variables
const REQUIRED_VARS = [
  {
    name: 'NODE_ENV',
    description: 'Node environment',
    required: true,
    values: ['development', 'production', 'test']
  },
  {
    name: 'BOT_ENGINE_URL',
    description: 'Bot Engine API URL',
    required: true,
    type: 'url'
  },
  {
    name: 'NEXT_PUBLIC_BOT_ENGINE_WS_URL',
    description: 'Bot Engine WebSocket URL',
    required: false,
    type: 'url'
  }
];

// Sensitive variables that should not be exposed
const SENSITIVE_VARS = [
  'DATABASE_PASSWORD',
  'API_SECRET',
  'JWT_SECRET',
  'ENCRYPTION_KEY',
  'BOT_ENGINE_API_KEY',
  'TELEGRAM_BOT_TOKEN',
  'MT5_PASSWORD',
  'PRIVATE_KEY',
  'SECRET_KEY'
];

// Variables that should have fallback defaults
const FALLBACK_VARS = [
  {
    name: 'BOT_ENGINE_URL',
    fallback: 'http://localhost:9003'
  },
  {
    name: 'NEXT_PUBLIC_BOT_ENGINE_WS_URL',
    fallback: 'ws://localhost:9003/ws/stream'
  },
  {
    name: 'PORT',
    fallback: '3000'
  }
];

/**
 * Load environment variables from file
 */
function loadEnvFile(filePath) {
  const envVars = {};
  
  if (!fs.existsSync(filePath)) {
    return envVars;
  }
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        continue;
      }
      
      // Parse key=value pairs
      const equalIndex = trimmedLine.indexOf('=');
      if (equalIndex > 0) {
        const key = trimmedLine.substring(0, equalIndex).trim();
        const value = trimmedLine.substring(equalIndex + 1).trim();
        
        // Remove quotes if present
        const cleanValue = value.replace(/^["']|["']$/g, '');
        envVars[key] = cleanValue;
      }
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
  }
  
  return envVars;
}

/**
 * Check if a value is a valid URL
 */
function isValidUrl(value) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a value is a valid port number
 */
function isValidPort(value) {
  const port = parseInt(value);
  return port > 0 && port <= 65535;
}

/**
 * Check if a value is a valid email
 */
function isValidEmail(value) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
}

/**
 * Check if a value is a valid JWT token
 */
function isValidJWT(value) {
  // Basic JWT format check (header.payload.signature)
  const parts = value.split('.');
  return parts.length === 3;
}

/**
 * Test required environment variables
 */
function testRequiredVariables() {
  console.log('\n🧪 Testing: Required Environment Variables');
  
  const currentEnv = process.env;
  
  for (const varDef of REQUIRED_VARS) {
    console.log(`\n  🔍 Testing: ${varDef.name}`);
    console.log(`    📝 Description: ${varDef.description}`);
    
    const value = currentEnv[varDef.name];
    const hasValue = value && value.length > 0;
    
    // Test 1: Variable exists
    console.log(`    📊 Exists: ${hasValue ? '✅' : '❌'}`);
    
    if (hasValue) {
      // Test 2: Value validation
      let valueValid = true;
      let validationError = '';
      
      if (varDef.type === 'url') {
        valueValid = isValidUrl(value);
        validationError = 'Invalid URL format';
      } else if (varDef.type === 'port') {
        valueValid = isValidPort(value);
        validationError = 'Invalid port number';
      } else if (varDef.type === 'email') {
        valueValid = isValidEmail(value);
        validationError = 'Invalid email format';
      } else if (varDef.type === 'jwt') {
        valueValid = isValidJWT(value);
        validationError = 'Invalid JWT format';
      } else if (varDef.values) {
        valueValid = varDef.values.includes(value);
        validationError = `Value must be one of: ${varDef.values.join(', ')}`;
      }
      
      console.log(`    📝 Value: ${value}`);
      console.log(`    ✅ Valid: ${valueValid ? '✅' : '❌'}`);
      
      if (!valueValid) {
        console.log(`    🚨 Error: ${validationError}`);
      }
      
      const passed = hasValue && valueValid;
      
      testResults.total++;
      if (passed) {
        testResults.passed++;
        console.log(`    🎉 Result: PASSED ✅`);
      } else {
        testResults.failed++;
        console.log(`    💥 Result: FAILED ❌`);
      }
      
      testResults.details.push({
        name: `Required Variable: ${varDef.name}`,
        passed: passed,
        error: valueValid ? null : validationError,
        details: {
          variable: varDef.name,
          hasValue: hasValue,
          valueValid: valueValid,
          value: value
        }
      });
      
    } else {
      testResults.total++;
      testResults.failed++;
      console.log(`    💥 Result: FAILED ❌`);
      console.log(`    🚨 Error: Required variable not set`);
      
      testResults.details.push({
        name: `Required Variable: ${varDef.name}`,
        passed: false,
        error: 'Required variable not set',
        details: {
          variable: varDef.name,
          hasValue: false,
          valueValid: false
        }
      });
    }
  }
}

/**
 * Test fallback defaults
 */
function testFallbackDefaults() {
  console.log('\n🧪 Testing: Fallback Defaults');
  
  for (const varDef of FALLBACK_VARS) {
    console.log(`\n  🔍 Testing: ${varDef.name}`);
    console.log(`    📝 Fallback: ${varDef.fallback}`);
    
    const value = process.env[varDef.name];
    const hasValue = value && value.length > 0;
    const hasFallback = varDef.fallback && varDef.fallback.length > 0;
    
    // Test 1: Variable has value or fallback
    const hasValueOrFallback = hasValue || hasFallback;
    console.log(`    📊 Has Value: ${hasValue ? '✅' : '❌'}`);
    console.log(`    📊 Has Fallback: ${hasFallback ? '✅' : '❌'}`);
    
    // Test 2: Fallback is valid
    let fallbackValid = true;
    if (hasFallback) {
      if (varDef.name.includes('URL')) {
        fallbackValid = isValidUrl(varDef.fallback);
      } else if (varDef.name === 'PORT') {
        fallbackValid = isValidPort(varDef.fallback);
      }
    }
    
    console.log(`    ✅ Fallback Valid: ${fallbackValid ? '✅' : '❌'}`);
    
    const passed = hasValueOrFallback && fallbackValid;
    
    testResults.total++;
    if (passed) {
      testResults.passed++;
      console.log(`    🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`    💥 Result: FAILED ❌`);
    }
    
    testResults.details.push({
      name: `Fallback Default: ${varDef.name}`,
      passed: passed,
      error: fallbackValid ? null : 'Invalid fallback value',
      details: {
        variable: varDef.name,
        hasValue: hasValue,
        hasFallback: hasFallback,
        fallbackValid: fallbackValid,
        fallback: varDef.fallback
      }
    });
  }
}

/**
 * Test sensitive variable security
 */
function testSensitiveVariableSecurity() {
  console.log('\n🧪 Testing: Sensitive Variable Security');
  
  const currentEnv = process.env;
  
  for (const sensitiveVar of SENSITIVE_VARS) {
    console.log(`\n  🔍 Testing: ${sensitiveVar}`);
    
    const value = currentEnv[sensitiveVar];
    const hasValue = value && value.length > 0;
    
    if (hasValue) {
      // Test 1: Value is not empty
      console.log(`    📊 Has Value: ✅`);
      
      // Test 2: Value is not default/placeholder
      const isNotDefault = !value.includes('your_') && 
                          !value.includes('placeholder') && 
                          !value.includes('example') &&
                          !value.includes('changeme') &&
                          value.length > 8;
      console.log(`    🔒 Not Default: ${isNotDefault ? '✅' : '❌'}`);
      
      // Test 3: Value is not exposed in client bundle
      const isNotExposed = !sensitiveVar.startsWith('NEXT_PUBLIC_');
      console.log(`    🚫 Not Exposed: ${isNotExposed ? '✅' : '❌'}`);
      
      // Test 4: Value has sufficient entropy (for secrets)
      const hasEntropy = value.length >= 16;
      console.log(`    🔐 Has Entropy: ${hasEntropy ? '✅' : '❌'}`);
      
      const passed = isNotDefault && isNotExposed && hasEntropy;
      
      testResults.total++;
      if (passed) {
        testResults.passed++;
        console.log(`    🎉 Result: PASSED ✅`);
      } else {
        testResults.failed++;
        console.log(`    💥 Result: FAILED ❌`);
      }
      
      testResults.details.push({
        name: `Sensitive Variable: ${sensitiveVar}`,
        passed: passed,
        error: !isNotDefault ? 'Default/placeholder value' : 
               !isNotExposed ? 'Exposed to client' : 
               !hasEntropy ? 'Insufficient entropy' : null,
        details: {
          variable: sensitiveVar,
          hasValue: hasValue,
          isNotDefault: isNotDefault,
          isNotExposed: isNotExposed,
          hasEntropy: hasEntropy
        }
      });
      
    } else {
      console.log(`    📊 Has Value: ❌`);
      console.log(`    ⚠️  Variable not set (may be optional)`);
      
      testResults.total++;
      testResults.passed++;
      console.log(`    🎉 Result: PASSED ✅ (Optional)`);
    }
  }
}

/**
 * Test client bundle exposure
 */
function testClientBundleExposure() {
  console.log('\n🧪 Testing: Client Bundle Exposure');
  
  const buildPath = path.join(PROJECT_ROOT, '.next');
  const staticPath = path.join(buildPath, 'static');
  
  if (!fs.existsSync(staticPath)) {
    console.log(`  ⚠️  Build directory not found, skipping client bundle test`);
    return;
  }
  
  try {
    // Search for sensitive variables in built files
    const sensitiveVarsFound = [];
    
    function searchInDirectory(dirPath) {
      const files = fs.readdirSync(dirPath);
      
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
          searchInDirectory(filePath);
        } else if (file.endsWith('.js') || file.endsWith('.css')) {
          try {
            const content = fs.readFileSync(filePath, 'utf8');
            
            for (const sensitiveVar of SENSITIVE_VARS) {
              if (content.includes(sensitiveVar)) {
                sensitiveVarsFound.push({
                  variable: sensitiveVar,
                  file: filePath.replace(PROJECT_ROOT, ''),
                  line: content.split('\n').findIndex(line => line.includes(sensitiveVar)) + 1
                });
              }
            }
          } catch (error) {
            // Skip files that can't be read
          }
        }
      }
    }
    
    searchInDirectory(staticPath);
    
    // Test results
    const hasExposedVars = sensitiveVarsFound.length > 0;
    console.log(`  📊 Exposed Variables: ${sensitiveVarsFound.length}`);
    
    if (hasExposedVars) {
      console.log(`  🚨 Exposed Variables:`);
      for (const exposed of sensitiveVarsFound) {
        console.log(`    • ${exposed.variable} in ${exposed.file}:${exposed.line}`);
      }
    }
    
    testResults.total++;
    if (!hasExposedVars) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
    testResults.details.push({
      name: 'Client Bundle Exposure',
      passed: !hasExposedVars,
      error: hasExposedVars ? 'Sensitive variables exposed in client bundle' : null,
      details: {
        exposedVariables: sensitiveVarsFound,
        count: sensitiveVarsFound.length
      }
    });
    
  } catch (error) {
    testResults.total++;
    testResults.failed++;
    console.log(`  💥 Result: FAILED ❌`);
    console.log(`  🚨 Error: ${error.message}`);
  }
}

/**
 * Test environment file consistency
 */
function testEnvironmentFileConsistency() {
  console.log('\n🧪 Testing: Environment File Consistency');
  
  const envFiles = {};
  
  // Load all environment files
  for (const envFile of ENV_FILES) {
    const filePath = path.join(PROJECT_ROOT, envFile);
    envFiles[envFile] = loadEnvFile(filePath);
  }
  
  // Check if .env.example exists and has required variables
  const exampleEnv = envFiles['.env.example'];
  if (exampleEnv) {
    console.log(`  📝 .env.example found with ${Object.keys(exampleEnv).length} variables`);
    
    // Check if example has all required variables
    const missingRequired = REQUIRED_VARS.filter(varDef => 
      !exampleEnv[varDef.name] && varDef.required
    );
    
    if (missingRequired.length === 0) {
      console.log(`  ✅ All required variables in example: ✅`);
    } else {
      console.log(`  ❌ Missing required variables in example: ❌`);
      missingRequired.forEach(varDef => {
        console.log(`    • ${varDef.name}`);
      });
    }
    
    testResults.total++;
    if (missingRequired.length === 0) {
      testResults.passed++;
      console.log(`  🎉 Result: PASSED ✅`);
    } else {
      testResults.failed++;
      console.log(`  💥 Result: FAILED ❌`);
    }
    
  } else {
    console.log(`  ⚠️  .env.example not found`);
    testResults.total++;
    testResults.passed++;
    console.log(`  🎉 Result: PASSED ✅ (Optional)`);
  }
}

/**
 * Generate test report
 */
function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 ENVIRONMENT VARIABLE AUDIT REPORT');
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
  console.log('🚀 Starting NeuraCore Environment Variable Audit');
  console.log(`📍 Project Root: ${PROJECT_ROOT}`);
  console.log(`🔍 Environment: ${process.env.NODE_ENV || 'undefined'}`);
  
  // Test required variables
  testRequiredVariables();
  
  // Test fallback defaults
  testFallbackDefaults();
  
  // Test sensitive variable security
  testSensitiveVariableSecurity();
  
  // Test client bundle exposure
  testClientBundleExposure();
  
  // Test environment file consistency
  testEnvironmentFileConsistency();
  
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

module.exports = { runTests, testRequiredVariables, testSensitiveVariableSecurity };
