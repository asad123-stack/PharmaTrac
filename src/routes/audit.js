const { v4: uuidv4 } = require('uuid');
const AuditLog = require('../models/AuditLog');
const AuditAnchor = require('../models/AuditAnchor');
const CustodyEvent = require('../models/CustodyEvent');

async function auditRoutes(fastify, options) {
  // Get audit logs
  fastify.get('/audit-logs', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const { userId, action, resourceId, startDate, endDate, page, limit } = request.query;

      const query = {};
      if (userId) query.userId = userId;
      if (action) query.action = action;
      if (resourceId) query.resourceId = resourceId;

      if (startDate || endDate) {
        query.timestamp = {};
        if (startDate) query.timestamp.$gte = new Date(startDate);
        if (endDate) query.timestamp.$lte = new Date(endDate);
      }

      const pageNum = parseInt(page) || 1;
      const limitNum = Math.min(parseInt(limit) || 20, 100);
      const skip = (pageNum - 1) * limitNum;

      const logs = await AuditLog.find(query)
        .skip(skip)
        .limit(limitNum)
        .sort({ timestamp: -1 });

      const total = await AuditLog.countDocuments(query);

      return reply.status(200).send({
        success: true,
        data: {
          logs,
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
        error: 'Failed to retrieve audit logs'
      });
    }
  });

  // Export compliance report
  fastify.post('/reports/compliance-export', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const { reportType, startDate, endDate, format } = request.body;

      const reportId = `report_${uuidv4()}`;

      const events = await CustodyEvent.find({
        timestamp: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      });

      // In production, this would generate an actual PDF/CSV file
      const report = {
        reportId,
        reportType: reportType || 'DSCSA_TRANSACTION_STATEMENT',
        periodFrom: startDate,
        periodTo: endDate,
        totalEvents: events.length,
        format: format || 'PDF',
        generatedAt: new Date().toISOString()
      };

      return reply.status(200).send({
        success: true,
        data: {
          reportId,
          reportType: report.reportType,
          downloadUrl: `https://api.pharmatrace.com/downloads/report_${reportId}.${format === 'CSV' ? 'csv' : 'pdf'}`,
          generatedAt: report.generatedAt,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to generate compliance report'
      });
    }
  });

  // Get blockchain anchor proof
  fastify.get('/audit-anchors/:batchId', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const anchor = await AuditAnchor.findOne({ batchId: request.params.batchId });

      if (!anchor) {
        return reply.status(404).send({
          success: false,
          error: 'No blockchain anchor found for this batch'
        });
      }

      return reply.status(200).send({
        success: true,
        data: {
          batchId: anchor.batchId,
          merkleRoot: anchor.merkleRoot,
          blockNumber: anchor.blockNumber,
          transactionHash: anchor.transactionHash,
          chainId: anchor.chainId,
          anchoredAt: anchor.anchoredAt,
          merkleProof: anchor.merkleProof,
          verificationUrl: anchor.verificationUrl,
          isVerified: anchor.isVerified
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to retrieve blockchain anchor'
      });
    }
  });
}

module.exports = auditRoutes;
