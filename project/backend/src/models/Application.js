const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'selected', 'rejected'],
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    studentProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'selected', 'rejected'],
      default: 'applied',
    },
    coverNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Cover note cannot exceed 1000 characters'],
    },
    recruiterNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Recruiter note cannot exceed 1000 characters'],
    },
    resumeSnapshot: {
      originalName: { type: String, default: '' },
      storedName: { type: String, default: '' },
      filePath: { type: String, default: '' },
      sizeBytes: { type: Number, default: 0 },
      extractedText: { type: String, default: '' },
    },
    aiAnalysis: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ResumeAnalysis',
      default: null,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, student: 1 }, { unique: true });
applicationSchema.index({ student: 1, createdAt: -1 });
applicationSchema.index({ job: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
