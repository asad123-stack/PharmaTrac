const { v4: uuidv4 } = require('uuid');
const Actor = require('../models/Actor');
const AuditLog = require('../models/AuditLog');

async function actorRoutes(fastify, options) {
  // Register new actor
  fastify.post('/actors', async (request, reply) => {
    try {
      const {
        organizationName, actorType, licenseNumber, licenseExpiryDate,
        gstNumber, address, coordinates, contactPerson
      } = request.body;

      const actorId = `actor_${actorType.toLowerCase()}_${uuidv4()}`;

      const actor = new Actor({
        actorId,
        organizationName,
        actorType,
        licenseNumber,
        licenseExpiryDate: new Date(licenseExpiryDate),
        licenseStatus: 'ACTIVE',
        gstNumber,
        address,
        coordinates,
        contactPerson,
        complianceScore: 100,
        status: 'ACTIVE',
        apiKey: `pk_live_${uuidv4()}`
      });

      await actor.save();

      // Log audit event
      const logId = `log_${uuidv4()}`;
      await AuditLog.create({
        logId,
        userId: request.user.userId,
        action: 'ACTOR_REGISTERED',
        resourceType: 'ACTOR',
        resourceId: actorId,
        timestamp: new Date()
      });

      return reply.status(201).send({
        success: true,
        data: {
          actorId,
          organizationName,
          actorType,
          status: 'ACTIVE',
          createdAt: actor.createdAt,
          apiKey: actor.apiKey
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: error.message || 'Failed to register actor'
      });
    }
  });

  // Get actor details
  fastify.get('/actors/:actorId', async (request, reply) => {
    try {
      const actor = await Actor.findOne({ actorId: request.params.actorId });

      if (!actor) {
        return reply.status(404).send({
          success: false,
          error: 'Actor not found'
        });
      }

      return reply.status(200).send({
        success: true,
        data: {
          actorId: actor.actorId,
          organizationName: actor.organizationName,
          actorType: actor.actorType,
          licenseNumber: actor.licenseNumber,
          licenseExpiryDate: actor.licenseExpiryDate,
          licenseStatus: actor.licenseStatus,
          address: actor.address,
          totalBatchesHandled: actor.totalBatchesHandled,
          anomalyRate: actor.anomalyRate,
          complianceScore: actor.complianceScore,
          lastActivityAt: actor.lastActivityAt
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to retrieve actor'
      });
    }
  });

  // List actors with filters
  fastify.get('/actors', async (request, reply) => {
    try {
      const query = {};

      if (request.query.actorType) query.actorType = request.query.actorType;
      if (request.query.licenseStatus) query.licenseStatus = request.query.licenseStatus;

      const page = parseInt(request.query.page) || 1;
      const limit = Math.min(parseInt(request.query.limit) || 20, 100);
      const skip = (page - 1) * limit;

      const items = await Actor.find(query)
        .skip(skip)
        .limit(limit)
        .select('-apiKey');

      const total = await Actor.countDocuments(query);

      return reply.status(200).send({
        success: true,
        data: {
          items,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to list actors'
      });
    }
  });

  // Update actor information
  fastify.patch('/actors/:actorId', async (request, reply) => {
    try {
      const actor = await Actor.findOne({ actorId: request.params.actorId });

      if (!actor) {
        return reply.status(404).send({
          success: false,
          error: 'Actor not found'
        });
      }

      const { contactEmail, primaryContactName, address } = request.body;

      actor.contactPerson = actor.contactPerson || {};
      if (contactEmail) actor.contactPerson.email = contactEmail;
      if (primaryContactName) actor.contactPerson.name = primaryContactName;
      if (address) actor.address = address;

      actor.updatedAt = new Date();
      await actor.save();

      // Log audit event
      const logId = `log_${uuidv4()}`;
      await AuditLog.create({
        logId,
        userId: request.user.userId,
        action: 'ACTOR_UPDATED',
        resourceType: 'ACTOR',
        resourceId: request.params.actorId,
        timestamp: new Date()
      });

      return reply.status(200).send({
        success: true,
        data: {
          actorId: actor.actorId,
          updatedAt: actor.updatedAt
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to update actor'
      });
    }
  });

  // Verify actor license
  fastify.get('/actors/:actorId/verify-license', async (request, reply) => {
    try {
      const actor = await Actor.findOne({ actorId: request.params.actorId });

      if (!actor) {
        return reply.status(404).send({
          success: false,
          error: 'Actor not found'
        });
      }

      const isValid = actor.licenseStatus === 'ACTIVE' && actor.licenseExpiryDate > new Date();
      const daysUntilExpiry = Math.floor((actor.licenseExpiryDate - new Date()) / (1000 * 60 * 60 * 24));

      return reply.status(200).send({
        success: true,
        data: {
          actorId: actor.actorId,
          licenseNumber: actor.licenseNumber,
          isValid,
          expiryDate: actor.licenseExpiryDate,
          daysUntilExpiry: Math.max(daysUntilExpiry, 0)
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to verify license'
      });
    }
  });
}

module.exports = actorRoutes;
