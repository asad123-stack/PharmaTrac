const mongoose = require('mongoose');

const auditAnchorSchema = new mongoose.Schema({
  anchorId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  batchId: {
    type: String,
    required: true,
    index: true
  },
  merkleRoot: {
    type: String,
    required: true
  },
  merkleProof: [String],
  blockNumber: Number,
  transactionHash: String,
  chainId: String,
  smartContractAddress: String,
  anchoredAt: {
    type: Date,
    default: Date.now
  },
  verifiedAt: Date,
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationUrl: String,
  custodyEventsIncluded: [String], // Event IDs included in this anchor
  status: {
    type: String,
    enum: ['PENDING', 'CONFIRMED', 'FAILED'],
    default: 'PENDING'
  }
}, { timestamps: true });

module.exports = mongoose.model('AuditAnchor', auditAnchorSchema);
