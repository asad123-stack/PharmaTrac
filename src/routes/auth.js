const { v4: uuidv4 } = require('uuid');
const AuthService = require('../services/AuthService');

async function authRoutes(fastify, options) {
  // Login endpoint
  fastify.post('/auth/login', async (request, reply) => {
    try {
      const { email, password } = request.body;

      if (!email || !password) {
        return reply.status(400).send({
          success: false,
          error: 'Email and password are required'
        });
      }

      const user = await AuthService.login(email, password);

      // Generate JWT tokens
      const accessToken = fastify.jwt.sign(
        {
          userId: user.userId,
          email: user.email,
          role: user.role,
          permissions: user.permissions
        },
        { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
      );

      const refreshToken = fastify.jwt.sign(
        {
          userId: user.userId,
          type: 'refresh'
        },
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
      );

      // Store refresh token in Redis
      await fastify.redis.set(
        `refresh_${user.userId}`,
        refreshToken,
        'EX',
        7 * 24 * 60 * 60 // 7 days
      );

      reply.setCookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });

      return reply.status(200).send({
        success: true,
        data: {
          accessToken,
          refreshToken,
          user: {
            userId: user.userId,
            email: user.email,
            name: user.name,
            role: user.role,
            organizationId: user.organizationId
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(401).send({
        success: false,
        error: error.message || 'Login failed',
        errorCode: 'INVALID_CREDENTIALS'
      });
    }
  });

  // Logout endpoint
  fastify.post('/auth/logout', async (request, reply) => {
    try {
      const user = request.user;

      // Remove refresh token from Redis
      await fastify.redis.del(`refresh_${user.userId}`);

      reply.clearCookie('refreshToken');

      return reply.status(200).send({
        success: true,
        message: 'Logged out successfully',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Logout failed'
      });
    }
  });

  // Register endpoint
  fastify.post('/auth/register', async (request, reply) => {
    try {
      const { email, password, name, organizationId, role } = request.body;

      if (!email || !password || !name || !organizationId) {
        return reply.status(400).send({
          success: false,
          error: 'Email, password, name, and organizationId are required'
        });
      }

      const result = await AuthService.register({
        email,
        password,
        name,
        organizationId,
        role: role || 'PHARMACY_USER'
      });

      return reply.status(201).send({
        success: true,
        message: 'User created successfully',
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      const statusCode = error.message.includes('already') ? 400 : 500;
      return reply.status(statusCode).send({
        success: false,
        error: error.message || 'Registration failed'
      });
    }
  });

  // Refresh token endpoint
  fastify.post('/auth/refresh', async (request, reply) => {
    try {
      const refreshToken = request.cookies.refreshToken || request.body.refreshToken;

      if (!refreshToken) {
        return reply.status(401).send({
          success: false,
          error: 'Refresh token is required',
          errorCode: 'NO_REFRESH_TOKEN'
        });
      }

      const payload = fastify.jwt.verify(refreshToken);

      if (payload.type !== 'refresh') {
        return reply.status(401).send({
          success: false,
          error: 'Invalid token type',
          errorCode: 'INVALID_TOKEN'
        });
      }

      // Verify token exists in Redis
      const storedToken = await fastify.redis.get(`refresh_${payload.userId}`);
      if (storedToken !== refreshToken) {
        return reply.status(401).send({
          success: false,
          error: 'Refresh token has been revoked',
          errorCode: 'TOKEN_REVOKED'
        });
      }

      const user = await AuthService.getUserInfo(payload.userId);

      const newAccessToken = fastify.jwt.sign(
        {
          userId: user.userId,
          email: user.email,
          role: user.role,
          permissions: user.permissions
        },
        { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
      );

      const newRefreshToken = fastify.jwt.sign(
        {
          userId: user.userId,
          type: 'refresh'
        },
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
      );

      await fastify.redis.set(
        `refresh_${user.userId}`,
        newRefreshToken,
        'EX',
        7 * 24 * 60 * 60
      );

      reply.setCookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });

      return reply.status(200).send({
        success: true,
        data: {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(401).send({
        success: false,
        error: 'Token refresh failed',
        errorCode: 'REFRESH_FAILED'
      });
    }
  });

  // Get current user info
  fastify.get('/auth/me', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const user = await AuthService.getUserInfo(request.user.userId);

      return reply.status(200).send({
        success: true,
        data: user,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to retrieve user information'
      });
    }
  });
}

module.exports = authRoutes;
