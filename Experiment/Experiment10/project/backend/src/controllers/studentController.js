const path = require('path');
const fs = require('fs');
const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { uploadsDir } = require('../middleware/uploadMiddleware');
const { extractTextFromPdf, safeDeleteFile } = require('../services/resumeParserService');
const { calculateProfileCompletion } = require('../utils/profileCompletion');
const { normalizeSkills } = require('../utils/eligibility');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

function formatProfileResponse(profile) {
  if (!profile) return null;
  const obj = profile.toObject ? profile.toObject() : profile;
  return {
    ...obj,
    resume: obj.resume?.storedName
      ? {
          originalName: obj.resume.originalName,
          storedName: obj.resume.storedName,
          sizeBytes: obj.resume.sizeBytes,
          mimeType: obj.resume.mimeType,
          uploadedAt: obj.resume.uploadedAt,
          extractedTextPreview: (obj.resume.extractedText || '').slice(0, 1200),
          characterCount: (obj.resume.extractedText || '').length,
        }
      : null,
  };
}

/**
 * GET /api/students/profile
 * Fetches the authenticated student's profile and completion metrics.
 */
const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  const completion = calculateProfileCompletion(profile);

  res.json({
    success: true,
    message: profile ? 'Student profile retrieved.' : 'No student profile created yet.',
    data: {
      profile: formatProfileResponse(profile),
      completion,
    },
  });
});

/**
 * PUT /api/students/profile
 * Creates or updates the student's academic profile, contact info, links, and skills.
 */
const upsertMyProfile = asyncHandler(async (req, res) => {
  const {
    name,
    rollNumber,
    branch,
    graduationYear,
    cgpa,
    activeBacklogs = 0,
    phone = '',
    bio = '',
    skills = [],
    links = {},
  } = req.body;

  if (!branch || !String(branch).trim()) {
    throw new ApiError(400, 'Branch is required.');
  }

  const parsedYear = Number(graduationYear);
  if (!Number.isInteger(parsedYear) || parsedYear < 2020 || parsedYear > 2035) {
    throw new ApiError(400, 'Graduation year must be a valid year between 2020 and 2035.');
  }

  const parsedCgpa = Number(cgpa);
  if (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
    throw new ApiError(400, 'CGPA must be a number between 0 and 10.');
  }

  const parsedBacklogs = Number(activeBacklogs);
  if (!Number.isInteger(parsedBacklogs) || parsedBacklogs < 0 || parsedBacklogs > 20) {
    throw new ApiError(400, 'Active backlogs must be a whole number between 0 and 20.');
  }

  if (name && String(name).trim().length >= 2) {
    await User.findByIdAndUpdate(req.user._id, { name: String(name).trim() });
  }

  const updateFields = {
    branch: String(branch).trim().toUpperCase(),
    graduationYear: parsedYear,
    cgpa: Number(parsedCgpa.toFixed(2)),
    activeBacklogs: parsedBacklogs,
    phone: String(phone || '').trim(),
    bio: String(bio || '').trim(),
    skills: normalizeSkills(skills),
    links: {
      linkedin: String(links.linkedin || '').trim(),
      github: String(links.github || '').trim(),
      portfolio: String(links.portfolio || '').trim(),
    },
  };

  if (rollNumber && String(rollNumber).trim()) {
    updateFields.rollNumber = String(rollNumber).trim().toUpperCase();
  } else {
    updateFields.$unset = { rollNumber: 1 };
  }

  const setFields = { ...updateFields };
  const unsetFields = setFields.$unset;
  delete setFields.$unset;

  const updateDoc = { $set: setFields };
  if (unsetFields) updateDoc.$unset = unsetFields;

  const profile = await StudentProfile.findOneAndUpdate(
    { user: req.user._id },
    updateDoc,
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  const completion = calculateProfileCompletion(profile);

  res.json({
    success: true,
    message: 'Student profile saved successfully.',
    data: {
      profile: formatProfileResponse(profile),
      completion,
    },
  });
});

/**
 * POST /api/students/resume
 * Uploads a PDF resume via Multer, extracts text via pdf-parse, and stores on profile.
 */
const uploadMyResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a PDF resume file under field name "resume".');
  }

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) {
    safeDeleteFile(req.file.path);
    throw new ApiError(400, 'Please complete and save your academic profile before uploading a resume.');
  }

  let extractedText;
  try {
    extractedText = await extractTextFromPdf(req.file.path);
  } catch (err) {
    safeDeleteFile(req.file.path);
    throw err;
  }

  // Delete previous resume file only if it isn't referenced by any submitted application snapshot
  const oldStoredName = profile.resume?.storedName;
  if (oldStoredName) {
    const usedInApplication = await Application.exists({ 'resumeSnapshot.storedName': oldStoredName });
    if (!usedInApplication) {
      safeDeleteFile(path.join(uploadsDir, path.basename(oldStoredName)));
    }
  }

  profile.resume = {
    originalName: req.file.originalname,
    storedName: req.file.filename,
    filePath: `uploads/${req.file.filename}`,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    extractedText,
    uploadedAt: new Date(),
  };

  await profile.save();
  const completion = calculateProfileCompletion(profile);

  res.status(200).json({
    success: true,
    message: 'Resume uploaded and parsed successfully.',
    data: {
      resume: formatProfileResponse(profile).resume,
      completion,
    },
  });
});

/**
 * GET /api/students/resume
 * Retrieves the student's uploaded resume metadata and extracted text preview.
 */
const getMyResume = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile || !profile.resume?.storedName) {
    throw new ApiError(404, 'No resume uploaded yet.');
  }

  res.json({
    success: true,
    message: 'Resume details retrieved.',
    data: {
      resume: formatProfileResponse(profile).resume,
    },
  });
});

/**
 * GET /api/students/resume/download?applicationId=...
 * Downloads the student's own resume PDF, or (for recruiters) the resume attached
 * to an application on one of the recruiter's own job postings.
 */
const downloadResume = asyncHandler(async (req, res) => {
  let targetStoredName = '';
  let downloadName = 'resume.pdf';

  if (req.user.role === 'student') {
    if (req.query.applicationId) {
      const app = await Application.findOne({ _id: req.query.applicationId, student: req.user._id });
      if (!app) throw new ApiError(404, 'Application not found.');
      targetStoredName = app.resumeSnapshot?.storedName || '';
      downloadName = app.resumeSnapshot?.originalName || 'resume.pdf';
    } else {
      const profile = await StudentProfile.findOne({ user: req.user._id });
      targetStoredName = profile?.resume?.storedName || '';
      downloadName = profile?.resume?.originalName || 'resume.pdf';
    }
  } else if (req.user.role === 'recruiter') {
    const { applicationId } = req.query;
    if (!applicationId) {
      throw new ApiError(400, 'applicationId query parameter is required for recruiters.');
    }

    const app = await Application.findById(applicationId);
    if (!app) {
      throw new ApiError(404, 'Application not found.');
    }

    const job = await Job.findById(app.job);
    if (!job || String(job.recruiter) !== String(req.user._id)) {
      throw new ApiError(403, 'You are not authorized to download this applicant resume.');
    }

    targetStoredName = app.resumeSnapshot?.storedName || '';
    downloadName = app.resumeSnapshot?.originalName || 'applicant-resume.pdf';
  }

  if (!targetStoredName) {
    throw new ApiError(404, 'No resume PDF is available for download.');
  }

  // Prevent path traversal by forcing basename inside uploadsDir
  const resolvedUploads = path.resolve(uploadsDir);
  const safePath = path.resolve(uploadsDir, path.basename(targetStoredName));
  if (!safePath.startsWith(resolvedUploads) || !fs.existsSync(safePath)) {
    throw new ApiError(404, 'Resume file was not found on the server.');
  }

  const safeDownloadName = downloadName.replace(/[^a-zA-Z0-9._-]/g, '_');
  res.download(safePath, safeDownloadName);
});

/**
 * GET /api/students/dashboard
 * Returns summary stats for the student dashboard.
 */
const getStudentDashboard = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  const completion = calculateProfileCompletion(profile);

  const [applications, openJobsCount] = await Promise.all([
    Application.find({ student: req.user._id })
      .populate({
        path: 'job',
        select: 'title type workMode location deadline company status',
        populate: { path: 'company', select: 'companyName' },
      })
      .populate('aiAnalysis', 'matchScore')
      .sort({ appliedAt: -1 })
      .limit(5),
    Job.countDocuments({
      approvalStatus: 'approved',
      status: 'open',
      deadline: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    }),
  ]);

  const statusCountsRaw = await Application.aggregate([
    { $match: { student: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const statusCounts = { applied: 0, shortlisted: 0, selected: 0, rejected: 0 };
  let totalApplications = 0;
  for (const row of statusCountsRaw) {
    statusCounts[row._id] = row.count;
    totalApplications += row.count;
  }

  res.json({
    success: true,
    message: 'Student dashboard data retrieved.',
    data: {
      completion,
      profile: formatProfileResponse(profile),
      stats: {
        openJobsCount,
        totalApplications,
        ...statusCounts,
      },
      recentApplications: applications,
    },
  });
});

module.exports = {
  getMyProfile,
  upsertMyProfile,
  uploadMyResume,
  getMyResume,
  downloadResume,
  getStudentDashboard,
};
