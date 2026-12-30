const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CompanyProfile',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [6000, 'Job description cannot exceed 6000 characters'],
    },
    type: {
      type: String,
      required: true,
      enum: {
        values: ['full-time', 'internship'],
        message: 'Type must be full-time or internship',
      },
    },
    workMode: {
      type: String,
      required: true,
      enum: {
        values: ['onsite', 'remote', 'hybrid'],
        message: 'Work mode must be onsite, remote, or hybrid',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    compensation: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Compensation text cannot exceed 80 characters'],
    },
    openings: {
      type: Number,
      default: 1,
      min: [1, 'Openings must be at least 1'],
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    eligibility: {
      minCgpa: {
        type: Number,
        default: 0,
        min: [0, 'Minimum CGPA cannot be negative'],
        max: [10, 'Minimum CGPA cannot exceed 10'],
      },
      allowedBranches: {
        type: [String],
        default: [],
      },
      graduationYears: {
        type: [Number],
        default: [],
      },
      maxBacklogs: {
        type: Number,
        default: 0,
        min: [0, 'Maximum backlogs cannot be negative'],
      },
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    // In this 2-role MVP (Student & Recruiter/TPO), postings are live immediately.
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
  },
  { timestamps: true }
);

jobSchema.index({ approvalStatus: 1, status: 1, deadline: 1 });
jobSchema.index({ recruiter: 1, createdAt: -1 });
jobSchema.index({ type: 1 });

module.exports = mongoose.model('Job', jobSchema);
