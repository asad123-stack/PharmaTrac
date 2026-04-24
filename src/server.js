require('dotenv').config();
const fastify = require('fastify');
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');
const rateLimit = require('@fastify/rate-limit');
const jwt = require('@fastify/jwt');
const mongoose = require('mongoose');
const redis = require('redis');

const authRoutes = require('./routes/auth');
const batchRoutes = require('./routes/batches');
const custodyRoutes = require('./routes/custody');
const actorRoutes = require('./routes/actors');
const anomalyRoutes = require('./routes/anomalies');
const qrRoutes = require('./routes/qr');
const auditRoutes = require('./routes/audit');
const healthRoutes = require('./routes/health');

// Initialize Fastify
const server = fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info'
  }
});

// Redis client
const redisClient = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// Connect Redis
redisClient.connect().catch(err => {
  server.log.error('Redis connection failed:', err);
});

// Register plugins
server.register(helmet);
server.register(cors, {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true
});

server.register(rateLimit, {
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  timeWindow: process.env.RATE_LIMIT_WINDOW_MS || '1 minute'
});

server.register(jwt, {
  secret: process.env.JWT_SECRET || 'your_secret_key'
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmatrace', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => server.log.info('MongoDB connected'))
.catch(err => server.log.error('MongoDB connection failed:', err));

// Middleware to attach redis client
server.decorate('redis', redisClient);

// Routes
server.register(healthRoutes, { prefix: '/api/v1' });
server.register(authRoutes, { prefix: '/api/v1' });
server.register(batchRoutes, { prefix: '/api/v1', onRequest: [server.authenticate] });
server.register(custodyRoutes, { prefix: '/api/v1', onRequest: [server.authenticate] });
server.register(actorRoutes, { prefix: '/api/v1', onRequest: [server.authenticate] });
server.register(anomalyRoutes, { prefix: '/api/v1', onRequest: [server.authenticate] });
server.register(qrRoutes, { prefix: '/api/v1' }); // QR verification is public
server.register(auditRoutes, { prefix: '/api/v1', onRequest: [server.authenticate] });

// Error handler
server.setErrorHandler((error, request, reply) => {
  server.log.error(error);
  
  if (error.statusCode === 429) {
    return reply.status(429).send({
      success: false,
      error: 'Too many requests',
      errorCode: 'RATE_LIMIT_EXCEEDED'
    });
  }

  if (error.statusCode === 401) {
    return reply.status(401).send({
      success: false,
      error: 'Unauthorized',
      errorCode: 'UNAUTHORIZED'
    });
  }

  reply.status(500).send({
    success: false,
    error: 'Internal server error',
    errorCode: 'INTERNAL_ERROR'
  });
});

// Start server
const start = async () => {
  try {
    await server.listen({
      port: parseInt(process.env.SERVER_PORT || 3000),
      host: process.env.SERVER_HOST || 'localhost'
    });
    server.log.info(`Server running at http://${process.env.SERVER_HOST || 'localhost'}:${process.env.SERVER_PORT || 3000}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();

module.exports = server;
