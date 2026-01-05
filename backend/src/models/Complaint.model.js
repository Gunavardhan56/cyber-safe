import mongoose from 'mongoose';

const complaintStatusEnum = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'CORRECTION_REQUIRED',
  'IN_PROGRESS',
  'ESCALATED',
  'CLOSED',
];

const cybercrimeCategoryEnum = [
  'Financial Fraud',
  'Scam Calls & Social Engineering',
  'Phishing & Malicious Links',
  'Attempted Fraud',
  'Data Theft / Blackmail / Sextortion',
  'Cyber Harassment / Impersonation',
  'Other Cybercrime',
];

const complaintSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: cybercrimeCategoryEnum,
      required: true,
    },
    originalText: {
      type: String,
      required: true,
      trim: true,
    },
    extractedData: {
      amount: {
        type: Number,
        default: null,
      },
      date: {
        type: Date,
        default: null,
      },
      time: {
        type: String,
        default: null,
      },
      platform: {
        type: String,
        default: null,
      },
      upiId: {
        type: String,
        default: null,
      },
      ifsc: {
        type: String,
        default: null,
      },
      accountNumber: {
        type: String,
        default: null,
      },
      phoneNumber: {
        type: String,
        default: null,
      },
      email: {
        type: String,
        default: null,
      },
      url: {
        type: String,
        default: null,
      },
    },
    formData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: complaintStatusEnum,
      default: 'SUBMITTED',
      required: true,
      index: true,
    },
    isEscalated: {
      type: Boolean,
      default: false,
    },
    complaintId: {
      type: String,
      unique: true,
      index: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Generate unique complaint ID before saving
// Format: CSB-YYYYMMDD-XXXX (e.g., CSB-20260103-A7F9)
complaintSchema.pre('save', async function (next) {
  if (!this.complaintId) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;
    
    // Generate 4-character random hex string
    const random = Math.random().toString(16).substring(2, 6).toUpperCase();
    
    this.complaintId = `CSB-${dateStr}-${random}`;
  }
  this.updatedAt = new Date();
  next();
});

const Complaint = mongoose.model('Complaint', complaintSchema);

export default Complaint;
export { complaintStatusEnum, cybercrimeCategoryEnum };

