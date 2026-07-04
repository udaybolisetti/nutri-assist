const mongoose = require('mongoose');

const systemLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userEmail: { type: String },
    userRole: { type: String },
    details: { type: mongoose.Schema.Types.Mixed },
    ipAddress: { type: String },
    userAgent: { type: String },
    level: {
      type: String,
      enum: ['info', 'warn', 'error', 'critical'],
      default: 'info',
    },
    statusCode: { type: Number },
  },
  { timestamps: true }
);

systemLogSchema.index({ createdAt: -1 });
systemLogSchema.index({ userId: 1 });
systemLogSchema.index({ level: 1 });

module.exports = mongoose.model('SystemLog', systemLogSchema);
