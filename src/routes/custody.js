const { v4: uuidv4 } = require('uuid');
const CustodyEvent = require('../models/CustodyEvent');
const Batch = require('../models/Batch');
const Actor = require('../models/Actor');
const AuditLog = require('../models/AuditLog');

async function custodyRoutes(fastify, options) {
  // Record custody event
  fastify.post('/custody-events', async (request, reply) => {
    try {
      const { batchId, eventType, fromActorId, toActorId, transferredQuantity, location, temperature, humidity, notes } = request.body;

      const eventId = `event_${uuidv4()}`;

      const custodyEvent = new CustodyEvent({
        eventId,
        batchId,
        eventType,
        fromActor: fromActorId ? { actorId: fromActorId } : null,
        toActor: toActorId ? { actorId: toActorId } : null,
        transferredQuantity,
        location,
        environmentalData: { temperature, humidity },
        status: 'RECORDED',
        notes,
        recordedBy: request.user.userId,
        timestamp: new Date()
      });

      await custodyEvent.save();

      // Update batch custody chain
      if (fromActorId && toActorId) {
        await Batch.updateOne(
          { batchId },
          {
            $push: {
              custodyChain: {
                from: fromActorId,
                to: toActorId,
                timestamp: new Date(),
                eventId
              }
            },
            $set: { lastUpdatedBy: request.user.userId }
          }
        );
      }

      // Log audit event
      const logId = `log_${uuidv4()}`;
      await AuditLog.create({
        logId,
        userId: request.user.userId,
        action: 'CUSTODY_EVENT_RECORDED',
        resourceType: 'CUSTODY_EVENT',
        resourceId: eventId,
        timestamp: new Date()
      });

      return reply.status(201).send({
        success: true,
        data: {
          eventId,
          batchId,
          eventType,
          timestamp: custodyEvent.timestamp,
          status: 'RECORDED'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: error.message || 'Failed to record custody event'
      });
    }
  });

  // Record receipt
  fastify.post('/custody-events/receipt', async (request, reply) => {
    try {
      const { batchId, receivedQuantity, receivedCondition, receivedDateTime, notes, inspection } = request.body;

      const eventId = `event_receipt_${uuidv4()}`;

      const custodyEvent = new CustodyEvent({
        eventId,
        batchId,
        eventType: 'RECEIPT',
        transferredQuantity: receivedQuantity,
        inspection,
        status: 'VERIFIED',
        notes,
        recordedBy: request.user.userId,
        timestamp: new Date(receivedDateTime)
      });

      await custodyEvent.save();

      // Update batch status
      await Batch.updateOne(
        { batchId },
        { $set: { status: 'DELIVERED', lastUpdatedBy: request.user.userId } }
      );

      return reply.status(201).send({
        success: true,
        data: {
          eventId,
          batchId,
          status: 'CUSTODY_CONFIRMED',
          receivedAt: custodyEvent.timestamp
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: error.message || 'Failed to record receipt'
      });
    }
  });

  // Get custody events for batch
  fastify.get('/custody-events', async (request, reply) => {
    try {
      const { batchId, limit } = request.query;

      const events = await CustodyEvent.find({ batchId })
        .sort({ timestamp: -1 })
        .limit(parseInt(limit) || 50);

      return reply.status(200).send({
        success: true,
        data: {
          events,
          totalEvents: events.length
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to retrieve custody events'
      });
    }
  });

  // Verify custody chain
  fastify.get('/custody-events/:batchId/verify', async (request, reply) => {
    try {
      const batch = await Batch.findOne({ batchId: request.params.batchId });
      if (!batch) {
        return reply.status(404).send({
          success: false,
          error: 'Batch not found'
        });
      }

      const events = await CustodyEvent.find({ batchId: request.params.batchId }).sort({ timestamp: 1 });

      const gaps = [];
      let isChainIntact = true;

      for (let i = 0; i < events.length - 1; i++) {
        const timeDiff = events[i + 1].timestamp - events[i].timestamp;
        if (timeDiff > 24 * 60 * 60 * 1000) { // More than 24 hours
          gaps.push({
            between: [events[i].eventId, events[i + 1].eventId],
            gapDuration: Math.floor(timeDiff / (60 * 60 * 1000)) + ' hours'
          });
          isChainIntact = false;
        }
      }

      return reply.status(200).send({
        success: true,
        data: {
          batchId: request.params.batchId,
          isChainIntact,
          gaps,
          chainStatus: isChainIntact ? 'VERIFIED' : 'HAS_GAPS',
          lastVerifiedAt: new Date()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to verify custody chain'
      });
    }
  });
}

module.exports = custodyRoutes;
