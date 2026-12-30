const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    rollNumber: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
      maxlength: [40, 'Roll number cannot exceed 40 characters'],
    },
    branch: {
      type: String,
      trim: true,
      uppercase: true,
      required: [true, 'Branch is required'],
      maxlength: [30, 'Branch cannot exceed 30 characters'],
    },
    graduationYear: {
      type: Number,
      required: [true, 'Graduation year is required'],
      min: [2020, 'Graduation year must be 2020 or later'],
      max: [2035, 'Graduation year must be 2035 or earlier'],
    },
    cgpa: {
      type: Number,
      required: [true, 'CGPA is required'],
      min: [0, 'CGPA cannot be negative'],
      max: [10, 'CGPA cannot exceed 10'],
    },
    activeBacklogs: {
      type: Number,
      default: 0,
      min: [0, 'Active backlogs cannot be negative'],
      max: [20, 'Active backlogs value looks invalid'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: [600, 'Bio cannot exceed 600 characters'],
    },
    skills: {
      type: [String],
      default: [],
    },
    links: {
      linkedin: { type: String, trim: true, default: '' },
      github: { type: String, trim: true, default: '' },
      portfolio: { type: String, trim: true, default: '' },
    },
    resume: {
      originalName: { type: String, default: '' },
      storedName: { type: String, default: '' },
      filePath: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      sizeBytes: { type: Number, default: 0 },
      extractedText: { type: String, default: '' },
      uploadedAt: { type: Date },
    },
  },
  { timestamps: true }
);

studentProfileSchema.index({ branch: 1, graduationYear: 1, cgpa: -1 });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
