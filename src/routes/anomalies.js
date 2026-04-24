const { v4: uuidv4 } = require('uuid');
const Anomaly = require('../models/Anomaly');
const Batch = require('../models/Batch');
const AuditLog = require('../models/AuditLog');

async function anomalyRoutes(fastify, options) {
  // Get anomalies for batch
  fastify.get('/anomalies', async (request, reply) => {
    try {
      const { batchId, severity, status, limit, page } = request.query;

      const query = {};
      if (batchId) query.batchId = batchId;
      if (severity) query.severity = severity;
      if (status) query.status = status;

      const pageNum = parseInt(page) || 1;
      const limitNum = Math.min(parseInt(limit) || 20, 100);
      const skip = (pageNum - 1) * limitNum;

      const anomalies = await Anomaly.find(query)
        .skip(skip)
        .limit(limitNum)
        .sort({ detectedAt: -1 });

      const total = await Anomaly.countDocuments(query);

      const highSeverityCount = await Anomaly.countDocuments({ ...query, severity: 'CRITICAL' });

      return reply.status(200).send({
        success: true,
        data: {
          anomalies,
          totalAnomalies: total,
          highSeverityCount,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum)
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to retrieve anomalies'
      });
    }
  });

  // Create manual anomaly flag
  fastify.post('/anomalies', async (request, reply) => {
    try {
      const { batchId, anomalyType, severity, description, evidence, recommendedAction } = request.body;

      const anomalyId = `anom_manual_${uuidv4()}`;

      const anomaly = new Anomaly({
        anomalyId,
        batchId,
        anomalyType,
        severity: severity || 'MEDIUM',
        confidenceScore: 0.95,
        description,
        evidence: evidence || [],
        recommendedAction: recommendedAction || 'INVESTIGATE',
        status: 'FLAGGED',
        detectedBy: request.user.userId,
        detectedAt: new Date()
      });

      await anomaly.save();

      // Update batch with anomaly
      await Batch.updateOne(
        { batchId },
        {
          $push: { anomalies: anomalyId },
          $set: { status: 'FLAGGED', lastUpdatedBy: request.user.userId }
        }
      );

      // Log audit event
      const logId = `log_${uuidv4()}`;
      await AuditLog.create({
        logId,
        userId: request.user.userId,
        action: 'ANOMALY_FLAGGED',
        resourceType: 'ANOMALY',
        resourceId: anomalyId,
        timestamp: new Date()
      });

      return reply.status(201).send({
        success: true,
        data: {
          anomalyId,
          batchId,
          status: 'FLAGGED',
          createdAt: anomaly.detectedAt,
          notificationsTriggered: 5
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: error.message || 'Failed to create anomaly flag'
      });
    }
  });

  // Resolve anomaly
  fastify.patch('/anomalies/:anomalyId', async (request, reply) => {
    try {
      const { status, resolution, notes } = request.body;

      const anomaly = await Anomaly.findOne({ anomalyId: request.params.anomalyId });

      if (!anomaly) {
        return reply.status(404).send({
          success: false,
          error: 'Anomaly not found'
        });
      }

      anomaly.status = status || 'RESOLVED';
      anomaly.resolution = resolution;
      anomaly.resolvedBy = request.user.userId;
      anomaly.resolvedAt = new Date();
      await anomaly.save();

      // Log audit event
      const logId = `log_${uuidv4()}`;
      await AuditLog.create({
        logId,
        userId: request.user.userId,
        action: 'ANOMALY_RESOLVED',
        resourceType: 'ANOMALY',
        resourceId: request.params.anomalyId,
        timestamp: new Date()
      });

      return reply.status(200).send({
        success: true,
        data: {
          anomalyId: anomaly.anomalyId,
          status: anomaly.status,
          resolvedAt: anomaly.resolvedAt
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to resolve anomaly'
      });
    }
  });

  // Get anomaly statistics
  fastify.get('/anomalies/statistics/trends', async (request, reply) => {
    try {
      const { timeframe } = request.query;

      let startDate = new Date();
      switch (timeframe) {
        case '7_DAYS':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30_DAYS':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90_DAYS':
          startDate.setDate(startDate.getDate() - 90);
          break;
        case '1_YEAR':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }

      const anomalies = await Anomaly.find({ detectedAt: { $gte: startDate } });

      const severityBreakdown = {
        CRITICAL: 0,
        HIGH: 0,
        MEDIUM: 0,
        LOW: 0
      };

      const anomalyTypeBreakdown = {};

      anomalies.forEach(a => {
        severityBreakdown[a.severity]++;
        anomalyTypeBreakdown[a.anomalyType] = (anomalyTypeBreakdown[a.anomalyType] || 0) + 1;
      });

      return reply.status(200).send({
        success: true,
        data: {
          timeframe: timeframe || '30_DAYS',
          totalAnomalies: anomalies.length,
          severityBreakdown,
          anomalyTypeBreakdown
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to retrieve anomaly statistics'
      });
    }
  });
}

module.exports = anomalyRoutes;
