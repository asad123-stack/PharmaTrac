const BatchService = require('../services/BatchService');

async function batchRoutes(fastify, options) {
  // Create batch
  fastify.post('/batches', async (request, reply) => {
    try {
      const result = await BatchService.createBatch(request.body, request.user.userId);

      return reply.status(201).send({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: error.message || 'Failed to create batch'
      });
    }
  });

  // Get batch details
  fastify.get('/batches/:batchId', async (request, reply) => {
    try {
      const batch = await BatchService.getBatch(request.params.batchId);

      return reply.status(200).send({
        success: true,
        data: batch,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(404).send({
        success: false,
        error: error.message
      });
    }
  });

  // List batches with filters
  fastify.get('/batches', async (request, reply) => {
    try {
      const filters = {
        status: request.query.status,
        manufacturerId: request.query.manufacturerId,
        productCode: request.query.productCode,
        batchNumber: request.query.batchNumber
      };

      const pagination = {
        page: parseInt(request.query.page) || 1,
        limit: parseInt(request.query.limit) || 20
      };

      const result = await BatchService.listBatches(filters, pagination);

      return reply.status(200).send({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to list batches'
      });
    }
  });

  // Get batch lineage
  fastify.get('/batches/:batchId/lineage', async (request, reply) => {
    try {
      const lineage = await BatchService.getBatchLineage(request.params.batchId);

      return reply.status(200).send({
        success: true,
        data: lineage,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(404).send({
        success: false,
        error: error.message
      });
    }
  });

  // Update batch status
  fastify.patch('/batches/:batchId', async (request, reply) => {
    try {
      const { status } = request.body;

      if (!status) {
        return reply.status(400).send({
          success: false,
          error: 'Status is required'
        });
      }

      const result = await BatchService.updateBatchStatus(
        request.params.batchId,
        status,
        request.user.userId
      );

      return reply.status(200).send({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: error.message || 'Failed to update batch'
      });
    }
  });

  // Generate QR codes
  fastify.post('/batches/:batchId/generate-qr', async (request, reply) => {
    try {
      const { quantity, format } = request.body;

      const result = await BatchService.generateQRCodes(
        request.params.batchId,
        quantity || 1000,
        format || 'SVG'
      );

      return reply.status(201).send({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: error.message || 'Failed to generate QR codes'
      });
    }
  });
}

module.exports = batchRoutes;
