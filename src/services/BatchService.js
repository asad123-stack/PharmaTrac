const { v4: uuidv4 } = require('uuid');
const Batch = require('../models/Batch');
const CustodyEvent = require('../models/CustodyEvent');
const AuditLog = require('../models/AuditLog');

class BatchService {
  async createBatch(batchData, userId) {
    try {
      const batchId = `batch_${uuidv4()}`;

      const batch = new Batch({
        batchId,
        batchNumber: batchData.batchNumber,
        productName: batchData.productName,
        productCode: batchData.productCode,
        manufacturer: {
          manufacturerId: batchData.manufacturerId,
          name: batchData.manufacturerName,
          location: batchData.manufacturerLocation
        },
        manufacturingDate: new Date(batchData.manufacturingDate),
        expiryDate: new Date(batchData.expiryDate),
        quantity: batchData.quantity,
        unitType: batchData.unitType,
        status: 'CREATED',
        storageRequirements: {
          temperature: {
            min: batchData.temperatureMin,
            max: batchData.temperatureMax
          },
          humidity: {
            min: batchData.humidityMin,
            max: batchData.humidityMax
          }
        },
        currentLocation: {
          address: batchData.location,
          coordinates: batchData.coordinates
        },
        createdBy: userId
      });

      await batch.save();

      // Log audit event
      await this.logAuditEvent({
        userId,
        action: 'BATCH_CREATED',
        resourceType: 'BATCH',
        resourceId: batchId,
        changes: { after: batch }
      });

      return {
        batchId,
        batchNumber: batch.batchNumber,
        status: batch.status,
        createdAt: batch.createdAt
      };
    } catch (error) {
      throw error;
    }
  }

  async getBatch(batchId) {
    try {
      const batch = await Batch.findOne({ batchId });
      if (!batch) {
        throw new Error('Batch not found');
      }
      return batch;
    } catch (error) {
      throw error;
    }
  }

  async listBatches(filters, pagination) {
    try {
      const query = {};

      if (filters.status) query.status = filters.status;
      if (filters.manufacturerId) query['manufacturer.manufacturerId'] = filters.manufacturerId;
      if (filters.productCode) query.productCode = new RegExp(filters.productCode, 'i');
      if (filters.batchNumber) query.batchNumber = new RegExp(filters.batchNumber, 'i');

      const page = pagination.page || 1;
      const limit = Math.min(pagination.limit || 20, 100);
      const skip = (page - 1) * limit;

      const items = await Batch.find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await Batch.countDocuments(query);

      return {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw error;
    }
  }

  async getBatchLineage(batchId) {
    try {
      const batch = await Batch.findOne({ batchId });
      if (!batch) {
        throw new Error('Batch not found');
      }

      const events = await CustodyEvent.find({ batchId }).sort({ timestamp: 1 });

      const timeline = events.map(event => ({
        eventId: event.eventId,
        eventType: event.eventType,
        actor: event.fromActor || event.toActor,
        timestamp: event.timestamp,
        location: event.location?.address,
        details: event.notes || `${event.eventType} event recorded`
      }));

      return {
        batchId,
        timeline
      };
    } catch (error) {
      throw error;
    }
  }

  async updateBatchStatus(batchId, newStatus, userId) {
    try {
      const batch = await Batch.findOne({ batchId });
      if (!batch) {
        throw new Error('Batch not found');
      }

      const oldStatus = batch.status;
      batch.status = newStatus;
      batch.lastUpdatedBy = userId;
      await batch.save();

      // Log audit event
      await this.logAuditEvent({
        userId,
        action: 'BATCH_STATUS_UPDATED',
        resourceType: 'BATCH',
        resourceId: batchId,
        changes: {
          before: { status: oldStatus },
          after: { status: newStatus }
        }
      });

      return {
        batchId,
        status: newStatus,
        updatedAt: batch.updatedAt
      };
    } catch (error) {
      throw error;
    }
  }

  async generateQRCodes(batchId, quantity, format = 'SVG') {
    try {
      const batch = await Batch.findOne({ batchId });
      if (!batch) {
        throw new Error('Batch not found');
      }

      const qrGenerationId = `qrgen_${uuidv4()}`;

      batch.qrCodes = {
        generated: true,
        count: quantity,
        format,
        generatedAt: new Date()
      };
      await batch.save();

      return {
        qrGenerationId,
        batchId,
        quantity,
        status: 'GENERATING',
        downloadUrl: `https://api.pharmatrace.com/downloads/qr_${batchId}.zip`
      };
    } catch (error) {
      throw error;
    }
  }

  async logAuditEvent(data) {
    try {
      const logId = `log_${uuidv4()}`;
      const auditLog = new AuditLog({
        logId,
        timestamp: new Date(),
        ...data
      });
      await auditLog.save();
    } catch (error) {
      console.error('Failed to log audit event:', error);
    }
  }
}

module.exports = new BatchService();
