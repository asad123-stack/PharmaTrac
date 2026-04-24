const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const Actor = require('../models/Actor');
const AuditLog = require('../models/AuditLog');

class AuthService {
  async register(userData) {
    try {
      // Check if email already exists
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        throw new Error('Email already registered');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, parseInt(process.env.BCRYPT_ROUNDS || 10));

      const userId = `user_${uuidv4()}`;

      const newUser = new User({
        userId,
        email: userData.email,
        password: hashedPassword,
        name: userData.name,
        role: userData.role || 'PHARMACY_USER',
        organizationId: userData.organizationId,
        status: 'PENDING_APPROVAL',
        permissions: this.getRolePermissions(userData.role)
      });

      await newUser.save();

      // Log audit event
      await this.logAuditEvent({
        userId: userId,
        userName: userData.name,
        action: 'USER_REGISTERED',
        resourceType: 'USER',
        resourceId: userId,
        status: 'SUCCESS'
      });

      return {
        userId,
        email: userData.email,
        status: 'PENDING_APPROVAL',
        message: 'User registered. Awaiting admin approval.'
      };
    } catch (error) {
      throw error;
    }
  }

  async login(email, password) {
    try {
      const user = await User.findOne({ email });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      if (user.status !== 'ACTIVE') {
        throw new Error('Account is not active');
      }

      if (user.lockUntil && user.lockUntil > Date.now()) {
        throw new Error('Account temporarily locked. Try again later.');
      }

      // Compare password
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        user.loginAttempts = (user.loginAttempts || 0) + 1;
        if (user.loginAttempts >= 5) {
          user.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // Lock for 30 minutes
        }
        await user.save();
        throw new Error('Invalid credentials');
      }

      // Reset login attempts
      user.loginAttempts = 0;
      user.lockUntil = null;
      user.lastLogin = new Date();
      await user.save();

      // Log audit event
      await this.logAuditEvent({
        userId: user.userId,
        userName: user.name,
        action: 'USER_LOGIN',
        resourceType: 'USER',
        resourceId: user.userId,
        status: 'SUCCESS'
      });

      return {
        userId: user.userId,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId,
        permissions: user.permissions
      };
    } catch (error) {
      throw error;
    }
  }

  async getUserInfo(userId) {
    try {
      const user = await User.findOne({ userId });
      if (!user) {
        throw new Error('User not found');
      }

      return {
        userId: user.userId,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId,
        permissions: user.permissions,
        status: user.status,
        createdAt: user.createdAt
      };
    } catch (error) {
      throw error;
    }
  }

  getRolePermissions(role) {
    const permissions = {
      MANUFACTURER_ADMIN: [
        'batch:create', 'batch:read', 'batch:update',
        'custody:read', 'custody:write',
        'qr:generate', 'qr:read',
        'anomaly:read',
        'actor:read',
        'audit:read'
      ],
      MANUFACTURER_USER: [
        'batch:read',
        'custody:read',
        'qr:read',
        'anomaly:read'
      ],
      DISTRIBUTOR_ADMIN: [
        'batch:read', 'batch:update',
        'custody:read', 'custody:write',
        'anomaly:read',
        'actor:read',
        'audit:read'
      ],
      DISTRIBUTOR_USER: [
        'batch:read',
        'custody:read', 'custody:write',
        'anomaly:read'
      ],
      PHARMACY_ADMIN: [
        'batch:read', 'batch:update',
        'custody:read', 'custody:write',
        'qr:verify',
        'anomaly:read',
        'actor:read'
      ],
      PHARMACY_USER: [
        'batch:read',
        'custody:read', 'custody:write',
        'qr:verify'
      ],
      REGULATOR_ADMIN: [
        'batch:read',
        'custody:read',
        'anomaly:read', 'anomaly:write',
        'actor:read', 'actor:update',
        'audit:read',
        'audit_anchor:read'
      ],
      REGULATOR_USER: [
        'batch:read',
        'custody:read',
        'anomaly:read',
        'actor:read'
      ],
      SYSTEM_ADMIN: [
        '*' // Full access
      ]
    };

    return permissions[role] || [];
  }

  async logAuditEvent(data) {
    try {
      const logId = `log_${uuidv4()}`;
      const auditLog = new AuditLog({
        logId,
        ...data
      });
      await auditLog.save();
    } catch (error) {
      console.error('Failed to log audit event:', error);
    }
  }
}

module.exports = new AuthService();
