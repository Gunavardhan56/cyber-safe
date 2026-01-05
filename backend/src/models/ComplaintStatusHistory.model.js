import mongoose from 'mongoose';
import { complaintStatusEnum } from './Complaint.model.js';

const statusHistorySchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: complaintStatusEnum,
      required: true,
    },
    changedBy: {
      type: String,
      enum: ['ADMIN', 'SYSTEM'],
      required: true,
    },
    changedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
statusHistorySchema.index({ complaintId: 1, timestamp: -1 });

const ComplaintStatusHistory = mongoose.model(
  'ComplaintStatusHistory',
  statusHistorySchema
);

export default ComplaintStatusHistory;

