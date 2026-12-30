const Job = require('../models/Job');
const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { extractTextFromPdf, safeDeleteFile } = require('../services/resumeParserService');
const { analyzeResumeAgainstJob } = require('../services/geminiService');
const { checkEligibility } = require('../utils/eligibility');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

const VALID_STATUSES = ['applied', 'shortlisted', 'selected', 'rejected'];

/**
 * POST /api/applications
 * Student applies to a job (supports optional PDF resume upload in the same request,
 * or reusing the PDF resume already saved on the student profile).
 * Validates eligibility, deadline, and duplicate applications server-side.
 * If GEMINI_API_KEY is configured, runs real Gemini analysis and links it without
 * ever auto-rejecting the candidate or fabricating fake scores on failure.
 */
const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverNote = '' } = req.body;

  if (!jobId) {
    if (req.file) safeDeleteFile(req.file.path);
    throw new ApiError(400, 'jobId is required.');
  }

  const job = await Job.findById(jobId).populate('company', 'companyName');
  if (!job) {
    if (req.file) safeDeleteFile(req.file.path);
    throw new ApiError(404, 'Opportunity not found.');
  }

  const existing = await Application.findOne({ job: job._id, student: req.user._id });
  if (existing) {
    if (req.file) safeDeleteFile(req.file.path);
    throw new ApiError(409, 'You have already applied for this opportunity.');
  }

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) {
    if (req.file) safeDeleteFile(req.file.path);
    throw new ApiError(400, 'Please complete your Student Profile before applying.');
  }

  const eligibility = checkEligibility(job, profile);
  if (!eligibility.isEligible) {
    if (req.file) safeDeleteFile(req.file.path);
    throw new ApiError(400, eligibility.reasons[0] || 'You do not meet the eligibility criteria for this job.', eligibility.reasons);
  }

  let resumeSnapshot;
  if (req.file) {
    let extractedText;
    try {
      extractedText = await extractTextFromPdf(req.file.path);
    } catch (err) {
      safeDeleteFile(req.file.path);
      throw err;
    }

    resumeSnapshot = {
      originalName: req.file.originalname,
      storedName: req.file.filename,
      filePath: `uploads/${req.file.filename}`,
      sizeBytes: req.file.size,
      extractedText,
    };

    // Keep the student's profile resume up to date too
    profile.resume = {
      ...resumeSnapshot,
      mimeType: req.file.mimetype,
      uploadedAt: new Date(),
    };
    await profile.save();
  } else if (profile.resume?.storedName && profile.resume?.extractedText) {
    resumeSnapshot = {
      originalName: profile.resume.originalName,
      storedName: profile.resume.storedName,
      filePath: profile.resume.filePath,
      sizeBytes: profile.resume.sizeBytes,
      extractedText: profile.resume.extractedText,
    };
  } else {
    throw new ApiError(400, 'Please upload your PDF resume before applying.');
  }

  // Reuse an existing analysis for the same resume & job, or attempt live Gemini analysis
  let linkedAnalysis = null;
  let aiStatus = 'skipped';
  let aiMessage = '';

  const previousAnalysis = await ResumeAnalysis.findOne({
    student: req.user._id,
    job: job._id,
    resumeFileName: resumeSnapshot.originalName,
  }).sort({ createdAt: -1 });

  if (previousAnalysis && !req.file) {
    linkedAnalysis = previousAnalysis;
    aiStatus = 'completed';
    aiMessage = 'Attached your previous Gemini AI analysis for this opportunity.';
  } else if ((process.env.GEMINI_API_KEY || '').trim()) {
    try {
      const result = await analyzeResumeAgainstJob({
        resumeText: resumeSnapshot.extractedText,
        job,
      });

      linkedAnalysis = await ResumeAnalysis.create({
        student: req.user._id,
        job: job._id,
        resumeFileName: resumeSnapshot.originalName,
        ...result,
      });
      aiStatus = 'completed';
      aiMessage = 'Resume analyzed with Google Gemini AI.';
    } catch (err) {
      // Do not block application submission or fake a score if external AI fails.
      aiStatus = 'failed';
      aiMessage = err.message || 'AI analysis could not be completed at this time.';
    }
  } else {
    aiStatus = 'not_configured';
    aiMessage = 'Application submitted. Add GEMINI_API_KEY in backend/.env to enable AI resume matching.';
  }

  const application = await Application.create({
    job: job._id,
    student: req.user._id,
    studentProfile: profile._id,
    status: 'applied',
    coverNote: String(coverNote || '').trim(),
    resumeSnapshot,
    aiAnalysis: linkedAnalysis ? linkedAnalysis._id : null,
    statusHistory: [
      {
        status: 'applied',
        changedBy: req.user._id,
        note: 'Application submitted',
        changedAt: new Date(),
      },
    ],
  });

  await application.populate([
    { path: 'job', select: 'title type workMode location deadline company', populate: { path: 'company', select: 'companyName' } },
    { path: 'aiAnalysis' },
  ]);

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully.',
    data: {
      application,
      aiStatus,
      aiMessage,
    },
  });
});

/**
 * GET /api/applications/mine
 * Lists all applications submitted by the authenticated student.
 */
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ student: req.user._id })
    .populate({
      path: 'job',
      select: 'title type workMode location compensation deadline status company eligibility',
      populate: { path: 'company', select: 'companyName industry' },
    })
    .populate('aiAnalysis')
    .sort({ appliedAt: -1 });

  res.json({
    success: true,
    message: 'Applications retrieved.',
    data: { applications },
  });
});

/**
 * GET /api/applications/job/:jobId
 * Lists all applicants for a specific job posting owned by the authenticated recruiter.
 * Never auto-rejects; displays AI match score alongside student profile & resume.
 */
const getApplicantsForJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId).populate('company', 'companyName');
  if (!job) {
    throw new ApiError(404, 'Opportunity not found.');
  }
  if (String(job.recruiter) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only view applicants for your own job postings.');
  }

  const applications = await Application.find({ job: job._id })
    .populate('student', 'name email')
    .populate('studentProfile', 'rollNumber branch graduationYear cgpa activeBacklogs phone skills links bio')
    .populate('aiAnalysis')
    .sort({ appliedAt: -1 });

  const formatted = applications.map((app) => {
    const obj = app.toObject();
    return {
      ...obj,
      resumeSnapshot: obj.resumeSnapshot
        ? {
            originalName: obj.resumeSnapshot.originalName,
            sizeBytes: obj.resumeSnapshot.sizeBytes,
            hasFile: Boolean(obj.resumeSnapshot.storedName),
            extractedTextPreview: (obj.resumeSnapshot.extractedText || '').slice(0, 600),
          }
        : null,
    };
  });

  res.json({
    success: true,
    message: 'Applicants retrieved.',
    data: {
      job,
      applicants: formatted,
    },
  });
});

/**
 * PATCH /api/applications/:id/status
 * Recruiter manually updates an applicant's status (applied, shortlisted, selected, rejected).
 */
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, recruiterNote = '' } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${VALID_STATUSES.join(', ')}.`);
  }

  const application = await Application.findById(req.params.id);
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  const job = await Job.findById(application.job);
  if (!job || String(job.recruiter) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only update applications for your own job postings.');
  }

  application.status = status;
  application.recruiterNote = String(recruiterNote || '').trim();
  application.statusHistory.push({
    status,
    changedBy: req.user._id,
    note: application.recruiterNote || `Status updated to ${status}`,
    changedAt: new Date(),
  });

  await application.save();
  await application.populate([
    { path: 'student', select: 'name email' },
    { path: 'studentProfile', select: 'rollNumber branch graduationYear cgpa activeBacklogs phone skills links' },
    { path: 'aiAnalysis' },
  ]);

  res.json({
    success: true,
    message: `Application status updated to "${status}".`,
    data: { application },
  });
});

module.exports = {
  applyToJob,
  getMyApplications,
  getApplicantsForJob,
  updateApplicationStatus,
};
