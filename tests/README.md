# NeuraCore System Verification Test Suite

This comprehensive test suite verifies all aspects of the NeuraCore trading dashboard system to ensure production readiness.

## 🎯 Test Coverage

### 1. API Endpoint Testing (`api-endpoint-tests.js`)
- **Purpose**: Tests all available API endpoints for proper functionality
- **Coverage**:
  - ✅ 200 responses for healthy endpoints
  - ✅ Request/response schema correctness
  - ✅ Failure cases (invalid inputs, missing params, unauthorized requests)
  - ✅ Clear logging with pass/fail status per endpoint
  - ✅ Response time validation
  - ✅ Content-type verification

**Endpoints Tested**:
- Bot Status: `/api/bot/status`, `/api/bot/status/cached`, `/api/bot/status/simple`
- Trading: `/api/symbols`, `/api/trading/symbols`
- Bot Events: `/api/bot-events`, `/api/bot-events/test`
- AI Trading: `/api/ai-trading/models`, `/api/ai-trading/signals`
- Analytics: `/api/analytics/*` (8 endpoints)
- Portfolio: `/api/portfolio/*` (3 endpoints)

### 2. Static Page Verification (`static-page-verification.js`)
- **Purpose**: Verifies static assets and page performance
- **Coverage**:
  - ✅ All static assets (HTML, CSS, JS, images) load properly
  - ✅ No broken links or missing resources
  - ✅ Page load performance validation
  - ✅ No console errors in browser
  - ✅ Build artifacts verification
  - ✅ Environment configuration check

**Pages Tested**:
- Home Page (`/`)
- Authentication Page (`/auth`)
- Test Auth Page (`/test-auth`)

**Assets Tested**:
- Favicon, manifest, service worker
- PWA icons (PNG, SVG formats)
- Offline page

### 3. WebSocket Error Boundary Testing (`websocket-error-boundary-test.js`)
- **Purpose**: Tests WebSocket connection resilience and error handling
- **Coverage**:
  - ✅ WebSocket connection loss scenarios
  - ✅ Error boundary fallback UI display
  - ✅ Error logging with stack traces
  - ✅ Reconnection attempts when configured
  - ✅ Recovery when WebSocket service comes back online

**Scenarios Tested**:
- Server down simulation
- Network drop simulation
- Invalid URL connection
- Authentication failure
- Connection recovery

### 4. Authentication Flow Testing (`auth-flow-test.js`)
- **Purpose**: Verifies authentication system functionality
- **Coverage**:
  - ✅ Signup, login, and logout flows
  - ✅ Invalid credentials handling
  - ✅ Expired tokens and refresh tokens
  - ✅ Session persistence across reloads
  - ✅ Protected route access control

**Flows Tested**:
- User registration
- User login
- Invalid credential rejection
- Protected route access
- Token validation
- Logout functionality

### 5. Environment Variable Audit (`env-variable-audit.js`)
- **Purpose**: Audits environment configuration and security
- **Coverage**:
  - ✅ Required environment variables verification
  - ✅ Fallback defaults for optional variables
  - ✅ Security of secrets (API keys, DB passwords)
  - ✅ Client bundle exposure check
  - ✅ Environment-specific value loading

**Security Checks**:
- Required variables present
- Sensitive variables not exposed
- Fallback defaults valid
- No secrets in client bundle
- Environment file consistency

## 🚀 Running Tests

### Prerequisites
1. **Application Running**: Start the dashboard with `npm run dev`
2. **Bot Engine**: Ensure Bot Engine is running on port 9003 (optional for some tests)
3. **Node.js**: Version 18+ required

### Quick Start
```bash
# Run all tests
npm test

# Run individual test suites
npm run test:api          # API endpoint testing
npm run test:static       # Static page verification
npm run test:websocket    # WebSocket error boundary testing
npm run test:auth         # Authentication flow testing
npm run test:env          # Environment variable audit
```

### Environment Configuration
Set these environment variables for testing:
```bash
export TEST_BASE_URL=http://localhost:3000
export TEST_WS_URL=ws://localhost:9003/ws/stream
export NODE_ENV=test
```

## 📊 Test Results

### Success Criteria
- **API Endpoints**: All endpoints return 200 status codes
- **Static Pages**: All pages load within 3 seconds
- **WebSocket**: Error boundaries handle connection failures gracefully
- **Authentication**: All auth flows work correctly
- **Environment**: All required variables present and secure

### Report Format
Each test suite generates detailed reports with:
- ✅ Pass/fail status for each test
- 📊 Performance metrics
- 🚨 Error details and recommendations
- 📈 Success rate percentages
- ⏱️ Execution times

## 🔧 Test Configuration

### Timeouts
- **API Tests**: 10 seconds per endpoint
- **Static Tests**: 15 seconds per page
- **WebSocket Tests**: 10 seconds per scenario
- **Auth Tests**: 10 seconds per flow
- **Env Tests**: 30 seconds total

### Retry Logic
- **API Tests**: 3 retry attempts with exponential backoff
- **WebSocket Tests**: 5 reconnection attempts
- **Static Tests**: No retries (fail fast)

## 🐛 Troubleshooting

### Common Issues

#### Application Not Running
```
❌ Application is not running at http://localhost:3000
```
**Solution**: Start the application with `npm run dev`

#### Bot Engine Not Available
```
❌ Bot Engine connection failed
```
**Solution**: Start Bot Engine on port 9003 or tests will use fallback data

#### Environment Variables Missing
```
❌ Required variable not set: BOT_ENGINE_URL
```
**Solution**: Create `.env.local` with required variables

#### WebSocket Connection Failed
```
❌ WebSocket connection failed: ECONNREFUSED
```
**Solution**: Ensure Bot Engine WebSocket server is running

### Debug Mode
Enable debug logging:
```bash
DEBUG=true npm test
```

## 📝 Adding New Tests

### 1. Create Test File
```javascript
// tests/new-test-suite.js
#!/usr/bin/env node

const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

async function runTests() {
  console.log('🚀 Starting New Test Suite');
  
  // Your test logic here
  
  generateReport();
}

function generateReport() {
  // Report generation logic
  process.exit(testResults.failed > 0 ? 1 : 0);
}

if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { runTests };
```

### 2. Add to Master Runner
Update `run-all-tests.js`:
```javascript
const TEST_SUITES = [
  // ... existing suites
  {
    name: 'New Test Suite',
    script: 'new-test-suite.js',
    description: 'Description of what this tests',
    timeout: 30000
  }
];
```

### 3. Add npm Script
Update `package.json`:
```json
{
  "scripts": {
    "test:new": "node tests/new-test-suite.js"
  }
}
```

## 🔒 Security Considerations

### Sensitive Data
- Tests never log sensitive information
- Environment variables are validated for security
- Client bundle is scanned for exposed secrets

### Test Data
- Uses test-specific user accounts
- Cleans up test data after completion
- No production data is modified

## 📈 Performance Benchmarks

### Expected Performance
- **API Endpoints**: < 1 second response time
- **Static Pages**: < 3 seconds load time
- **WebSocket**: < 2 seconds connection time
- **Authentication**: < 5 seconds for full flow

### Monitoring
- Response times are logged for each test
- Slow tests are flagged in reports
- Performance trends can be tracked over time

## 🤝 Contributing

### Test Standards
1. **Clear Naming**: Test names should describe what is being tested
2. **Comprehensive Coverage**: Test both success and failure scenarios
3. **Detailed Logging**: Provide clear pass/fail information
4. **Error Handling**: Gracefully handle test failures
5. **Documentation**: Document any special setup requirements

### Code Style
- Use async/await for asynchronous operations
- Include timeout handling for all network requests
- Provide meaningful error messages
- Follow the existing test structure and patterns

## 📚 Additional Resources

- [API Documentation](../docs/ARCHITECTURE_DATA_FLOW.md)
- [Data Flow Diagrams](../docs/DATA_FLOW_DIAGRAM.md)
- [Developer Quick Reference](../docs/DEVELOPER_QUICK_REFERENCE.md)
- [Main README](../README.md)

---

**Remember**: These tests ensure your system is production-ready. Run them before every deployment! 🚀
