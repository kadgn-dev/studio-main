const client = require('prom-client');
const responseTime = require('response-time');

// Create a Registry which registers the metrics
const register = new client.Registry();

// Enable collection of default metrics
client.collectDefaultMetrics({
  app: 'neura-tradic-dashboard',
  prefix: 'neura_',
  timeout: 10000,
  gcDurationBuckets: [0.1, 0.2, 0.3, 0.4, 0.5, 0.8, 1, 2, 3],
  register
});

// Create custom metrics
const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
});

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

const activeUsers = new client.Gauge({
  name: 'active_users',
  help: 'Number of active users',
  registers: [register],
});

const databaseQueryDuration = new client.Histogram({
  name: 'database_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation', 'collection'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5],
  registers: [register],
});

// Create a middleware for metrics collection
const metricsMiddleware = responseTime((req, res, time) => {
  const route = req.route ? req.route.path : req.path;
  const statusCode = res.statusCode;
  const method = req.method;

  httpRequestDurationMicroseconds
    .labels(method, route, statusCode)
    .observe(time / 1000);

  httpRequestsTotal
    .labels(method, route, statusCode)
    .inc();
});

// Function to track database query time
const trackQueryTime = (operation, collection) => {
  const end = databaseQueryDuration.startTimer();
  return () => end({ operation, collection });
};

// Function to expose metrics endpoint
const metricsHandler = async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).end(error);
  }
};

// Function to reset metrics (useful for tests)
const resetMetrics = () => {
  register.resetMetrics();
};

module.exports = {
  register,
  metricsMiddleware,
  trackQueryTime,
  metricsHandler,
  resetMetrics,
  activeUsers,
  httpRequestDurationMicroseconds,
  httpRequestsTotal,
  databaseQueryDuration,
};
