const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  logId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  userName: String,
  action: {
    type: String,
    required: true,
    index: true
  },
  resourceType: {
    type: String,
    enum: ['BATCH', 'CUSTODY_EVENT', 'ACTOR', 'USER', 'ANOMALY', 'AUDIT_ANCHOR'],
    required: true
  },
  resourceId: {
    type: String,
    index: true
  },
  changes: {
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE'],
    default: 'SUCCESS'
  },
  errorMessage: String,
  ipAddress: String,
  userAgent: String,
  organizationId: String
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);
