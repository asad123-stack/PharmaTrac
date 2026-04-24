const Batch = require('../models/Batch');

async function qrRoutes(fastify, options) {
  // Get QR code for batch (public)
  fastify.get('/qr-codes/batch/:batchId', async (request, reply) => {
    try {
      const batch = await Batch.findOne({ batchId: request.params.batchId });

      if (!batch) {
        return reply.status(404).send({
          success: false,
          error: 'Batch not found'
        });
      }

      // Generate QR data payload
      const qrPayload = {
        batchId: batch.batchId,
        batchNumber: batch.batchNumber,
        manufacturerId: batch.manufacturer.manufacturerId,
        timestamp: new Date().toISOString()
      };

      // In production, this would be signed with manufacturer's private key
      const signedQR = fastify.jwt.sign(qrPayload);

      return reply.status(200).send({
        success: true,
        data: {
          batchId: batch.batchId,
          qrData: signedQR,
          format: 'JWT'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to generate QR code'
      });
    }
  });

  // Generate QR codes for batch (for download)
  fastify.post('/qr-codes/generate', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const { batchId, quantity, format } = request.body;

      const batch = await Batch.findOne({ batchId });

      if (!batch) {
        return reply.status(404).send({
          success: false,
          error: 'Batch not found'
        });
      }

      const qrGenerationId = `qrgen_${require('uuid').v4()}`;

      return reply.status(201).send({
        success: true,
        data: {
          qrGenerationId,
          batchId,
          quantity: quantity || 1000,
          status: 'GENERATING',
          downloadUrl: `https://api.pharmatrace.com/downloads/qr_${batchId}.zip`,
          estimatedCompletionTime: new Date(Date.now() + 5 * 60 * 1000).toISOString()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to initiate QR code generation'
      });
    }
  });

  // Verify QR code (public endpoint - rate limited)
  fastify.post('/qr-codes/verify', async (request, reply) => {
    try {
      const { qrData, timestamp } = request.body;

      if (!qrData) {
        return reply.status(400).send({
          success: false,
          error: 'QR data is required'
        });
      }

      let payload;
      try {
        payload = fastify.jwt.verify(qrData);
      } catch (err) {
        return reply.status(400).send({
          success: false,
          error: 'QR code invalid or forged',
          data: {
            status: 'COUNTERFEIT_SUSPECTED',
            recommendedAction: 'DO_NOT_DISPENSE'
          }
        });
      }

      const batch = await Batch.findOne({ batchId: payload.batchId });

      if (!batch) {
        return reply.status(400).send({
          success: false,
          error: 'Batch not found',
          data: {
            status: 'BATCH_NOT_IN_SYSTEM',
            recommendedAction: 'DO_NOT_DISPENSE'
          }
        });
      }

      // Check if batch is expired
      if (batch.expiryDate < new Date()) {
        return reply.status(200).send({
          success: true,
          data: {
            batchId: batch.batchId,
            batchNumber: batch.batchNumber,
            productName: batch.productName,
            manufacturer: batch.manufacturer.name,
            manufacturingDate: batch.manufacturingDate,
            expiryDate: batch.expiryDate,
            isAuthentic: true,
            status: 'EXPIRED',
            recommendedAction: 'DO_NOT_DISPENSE',
            verificationTimestamp: new Date().toISOString()
          }
        });
      }

      // Check for anomalies
      const hasAnomalies = batch.anomalies && batch.anomalies.length > 0;

      return reply.status(200).send({
        success: true,
        data: {
          batchId: batch.batchId,
          batchNumber: batch.batchNumber,
          productName: batch.productName,
          manufacturer: batch.manufacturer.name,
          manufacturingDate: batch.manufacturingDate,
          expiryDate: batch.expiryDate,
          isAuthentic: !hasAnomalies,
          status: hasAnomalies ? 'FLAGGED' : 'SAFE_TO_DISPENSE',
          anomalies: batch.anomalies || [],
          verificationTimestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'QR verification failed'
      });
    }
  });
}

module.exports = qrRoutes;
