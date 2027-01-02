const Job = require('../models/Job');
const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { analyzeResumeAgainstJob } = require('../services/geminiService');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

/**
 * POST /api/ai/analyze-resume
 * Calls the real Google Gemini API to compare the student's uploaded resume
 * against a target job description. Persists and returns the report.
 */
const analyzeResume = asyncHandler(async (req, res) => {
  const { jobId } = req.body;

  if (!jobId) {
    throw new ApiError(400, 'Please select a job/internship to analyze your resume against.');
  }

  const job = await Job.findById(jobId).populate('company', 'companyName');
  if (!job) {
    throw new ApiError(404, 'Selected opportunity not found.');
  }

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile || !profile.resume?.extractedText) {
    throw new ApiError(400, 'Please upload a PDF resume on your Profile page before running AI analysis.');
  }

  const result = await analyzeResumeAgainstJob({
    resumeText: profile.resume.extractedText,
    job,
  });

  const analysis = await ResumeAnalysis.create({
    student: req.user._id,
    job: job._id,
    resumeFileName: profile.resume.originalName || 'resume.pdf',
    ...result,
  });

  // If the student already applied for this job, attach the newest analysis to their application
  await Application.findOneAndUpdate(
    { job: job._id, student: req.user._id },
    { $set: { aiAnalysis: analysis._id } }
  );

  await analysis.populate({
    path: 'job',
    select: 'title type workMode location company',
    populate: { path: 'company', select: 'companyName' },
  });

  res.status(201).json({
    success: true,
    message: 'AI resume analysis completed.',
    data: { analysis },
  });
});

/**
 * POST /api/ai/analyze-application/:applicationId
 * Allows a recruiter (owning the job) to trigger real Gemini AI analysis for an applicant
 * whose application was submitted before GEMINI_API_KEY was configured.
 */
const analyzeApplicantResume = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.applicationId);
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  const job = await Job.findById(application.job).populate('company', 'companyName');
  if (!job || String(job.recruiter) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only analyze applicants for your own job postings.');
  }

  const resumeText = application.resumeSnapshot?.extractedText || '';
  if (!resumeText) {
    throw new ApiError(400, 'No parsed resume text is available for this applicant.');
  }

  const result = await analyzeResumeAgainstJob({
    resumeText,
    job,
  });

  const analysis = await ResumeAnalysis.create({
    student: application.student,
    job: job._id,
    resumeFileName: application.resumeSnapshot?.originalName || 'resume.pdf',
    ...result,
  });

  application.aiAnalysis = analysis._id;
  await application.save();

  res.status(201).json({
    success: true,
    message: 'Applicant resume analyzed with Google Gemini AI.',
    data: { analysis },
  });
});

/**
 * GET /api/ai/analyses
 * Returns past Gemini AI resume analyses for the authenticated student.
 */
const getMyAnalyses = asyncHandler(async (req, res) => {
  const analyses = await ResumeAnalysis.find({ student: req.user._id })
    .populate({
      path: 'job',
      select: 'title type workMode location company',
      populate: { path: 'company', select: 'companyName' },
    })
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({
    success: true,
    message: 'Saved AI analyses retrieved.',
    data: { analyses },
  });
});

/**
 * GET /api/ai/status
 * Reports whether GEMINI_API_KEY is configured on the server (never exposes the key!).
 */
const getAiStatus = asyncHandler(async (_req, res) => {
  const configured = Boolean((process.env.GEMINI_API_KEY || '').trim());
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

  res.json({
    success: true,
    message: configured ? 'Google Gemini API is configured.' : 'GEMINI_API_KEY is not configured yet.',
    data: { configured, model },
  });
});

module.exports = {
  analyzeResume,
  analyzeApplicantResume,
  getMyAnalyses,
  getAiStatus,
};
