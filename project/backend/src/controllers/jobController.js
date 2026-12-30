const Job = require('../models/Job');
const CompanyProfile = require('../models/CompanyProfile');
const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { checkEligibility, normalizeSkills } = require('../utils/eligibility');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

function parseNumberList(input) {
  const raw = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];

  return [...new Set(raw.map((v) => Number(String(v).trim())).filter((n) => Number.isInteger(n) && n >= 2020 && n <= 2035))];
}

function parseBranchList(input) {
  const raw = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];

  return [...new Set(raw.map((v) => String(v || '').trim().toUpperCase()).filter(Boolean))];
}

/**
 * POST /api/jobs
 * Recruiter creates a new job or internship posting.
 */
const createJob = asyncHandler(async (req, res) => {
  const company = await CompanyProfile.findOne({ user: req.user._id });
  if (!company) {
    throw new ApiError(400, 'Please complete your Company Profile before posting an opportunity.');
  }

  const {
    title,
    description,
    type,
    workMode,
    location,
    compensation = '',
    openings = 1,
    requiredSkills = [],
    eligibility = {},
    deadline,
  } = req.body;

  if (!title || !String(title).trim()) {
    throw new ApiError(400, 'Job title is required.');
  }
  if (!description || String(description).trim().length < 20) {
    throw new ApiError(400, 'Job description must be at least 20 characters.');
  }
  if (!['full-time', 'internship'].includes(type)) {
    throw new ApiError(400, 'Opportunity type must be "full-time" or "internship".');
  }
  if (!['onsite', 'remote', 'hybrid'].includes(workMode)) {
    throw new ApiError(400, 'Work mode must be "onsite", "remote", or "hybrid".');
  }
  if (!location || !String(location).trim()) {
    throw new ApiError(400, 'Location is required.');
  }
  if (!deadline || Number.isNaN(new Date(deadline).getTime())) {
    throw new ApiError(400, 'A valid application deadline date is required.');
  }

  const minCgpa = Number(eligibility.minCgpa ?? 0);
  if (Number.isNaN(minCgpa) || minCgpa < 0 || minCgpa > 10) {
    throw new ApiError(400, 'Minimum CGPA must be between 0 and 10.');
  }

  const maxBacklogs = Number(eligibility.maxBacklogs ?? 0);
  if (!Number.isInteger(maxBacklogs) || maxBacklogs < 0) {
    throw new ApiError(400, 'Maximum backlogs must be a non-negative integer.');
  }

  const parsedOpenings = Number(openings);
  if (!Number.isInteger(parsedOpenings) || parsedOpenings < 1) {
    throw new ApiError(400, 'Number of openings must be at least 1.');
  }

  const job = await Job.create({
    recruiter: req.user._id,
    company: company._id,
    title: String(title).trim(),
    description: String(description).trim(),
    type,
    workMode,
    location: String(location).trim(),
    compensation: String(compensation || '').trim(),
    openings: parsedOpenings,
    requiredSkills: normalizeSkills(requiredSkills),
    eligibility: {
      minCgpa: Number(minCgpa.toFixed(2)),
      allowedBranches: parseBranchList(eligibility.allowedBranches),
      graduationYears: parseNumberList(eligibility.graduationYears),
      maxBacklogs,
    },
    deadline: new Date(deadline),
    approvalStatus: 'approved',
    status: 'open',
  });

  await job.populate('company', 'companyName industry location website');

  res.status(201).json({
    success: true,
    message: 'Opportunity posted successfully.',
    data: { job },
  });
});

/**
 * GET /api/jobs/mine
 * Lists all jobs created by the authenticated recruiter along with applicant counts.
 */
const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user._id })
    .populate('company', 'companyName industry location')
    .sort({ createdAt: -1 });

  const jobIds = jobs.map((j) => j._id);
  const counts = jobIds.length
    ? await Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$job', count: { $sum: 1 } } },
      ])
    : [];

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const result = jobs.map((job) => ({
    ...job.toObject(),
    applicantCount: countMap.get(String(job._id)) || 0,
  }));

  res.json({
    success: true,
    message: 'Recruiter postings retrieved.',
    data: { jobs: result },
  });
});

/**
 * GET /api/jobs
 * Lists open & approved opportunities with search and filtering.
 * When called by a student, attaches eligibility summary and hasApplied flag.
 */
const listJobs = asyncHandler(async (req, res) => {
  const { search = '', type = '', workMode = '', branch = '', eligibleOnly = '' } = req.query;

  const query = {
    approvalStatus: 'approved',
    status: 'open',
  };

  if (type && ['full-time', 'internship'].includes(type)) {
    query.type = type;
  }

  if (workMode && ['onsite', 'remote', 'hybrid'].includes(workMode)) {
    query.workMode = workMode;
  }

  if (branch && String(branch).trim()) {
    const normalizedBranch = String(branch).trim().toUpperCase();
    query.$or = [
      { 'eligibility.allowedBranches': { $size: 0 } },
      { 'eligibility.allowedBranches': normalizedBranch },
    ];
  }

  let jobs = await Job.find(query)
    .populate('company', 'companyName industry location website')
    .sort({ createdAt: -1 });

  // Keyword search across title, company name, skills, location, and description
  const trimmedSearch = String(search || '').trim().toLowerCase();
  if (trimmedSearch) {
    jobs = jobs.filter((job) => {
      const haystack = [
        job.title,
        job.location,
        job.company?.companyName || '',
        job.description,
        ...(job.requiredSkills || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmedSearch);
    });
  }

  let studentProfile = null;
  let appliedJobIds = new Set();

  if (req.user && req.user.role === 'student') {
    const [profile, applications] = await Promise.all([
      StudentProfile.findOne({ user: req.user._id }),
      Application.find({ student: req.user._id }).select('job status'),
    ]);
    studentProfile = profile;
    appliedJobIds = new Set(applications.map((a) => String(a.job)));
  }

  let enriched = jobs.map((job) => {
    const obj = job.toObject();
    const eligibilityResult = checkEligibility(job, studentProfile);
    return {
      ...obj,
      hasApplied: appliedJobIds.has(String(job._id)),
      eligibilityResult: req.user?.role === 'student' ? eligibilityResult : null,
    };
  });

  if (eligibleOnly === 'true' && req.user?.role === 'student') {
    enriched = enriched.filter((item) => item.eligibilityResult?.isEligible);
  }

  res.json({
    success: true,
    message: 'Opportunities retrieved.',
    data: {
      jobs: enriched,
      total: enriched.length,
    },
  });
});

/**
 * GET /api/jobs/:id
 * Returns full job details with eligibility breakdown and existing AI analysis (for students).
 */
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate(
    'company',
    'companyName industry location website description hrContactEmail'
  );

  if (!job) {
    throw new ApiError(404, 'Opportunity not found.');
  }

  let eligibilityResult = null;
  let existingApplication = null;
  let latestAnalysis = null;
  let studentResume = null;

  if (req.user?.role === 'student') {
    const [profile, application, analysis] = await Promise.all([
      StudentProfile.findOne({ user: req.user._id }),
      Application.findOne({ job: job._id, student: req.user._id }).populate('aiAnalysis'),
      ResumeAnalysis.findOne({ job: job._id, student: req.user._id }).sort({ createdAt: -1 }),
    ]);

    eligibilityResult = checkEligibility(job, profile);
    existingApplication = application;
    latestAnalysis = analysis;
    if (profile?.resume?.storedName) {
      studentResume = {
        originalName: profile.resume.originalName,
        sizeBytes: profile.resume.sizeBytes,
        uploadedAt: profile.resume.uploadedAt,
      };
    }
  }

  res.json({
    success: true,
    message: 'Opportunity details retrieved.',
    data: {
      job,
      eligibilityResult,
      existingApplication,
      latestAnalysis,
      studentResume,
    },
  });
});

/**
 * PUT /api/jobs/:id
 * Updates a job posting owned by the authenticated recruiter.
 */
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Opportunity not found.');
  }
  if (String(job.recruiter) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only edit your own job postings.');
  }

  const {
    title,
    description,
    type,
    workMode,
    location,
    compensation,
    openings,
    requiredSkills,
    eligibility,
    deadline,
    status,
  } = req.body;

  if (title !== undefined) {
    if (!String(title).trim()) throw new ApiError(400, 'Job title cannot be empty.');
    job.title = String(title).trim();
  }
  if (description !== undefined) {
    if (String(description).trim().length < 20) {
      throw new ApiError(400, 'Job description must be at least 20 characters.');
    }
    job.description = String(description).trim();
  }
  if (type !== undefined) {
    if (!['full-time', 'internship'].includes(type)) {
      throw new ApiError(400, 'Type must be full-time or internship.');
    }
    job.type = type;
  }
  if (workMode !== undefined) {
    if (!['onsite', 'remote', 'hybrid'].includes(workMode)) {
      throw new ApiError(400, 'Work mode must be onsite, remote, or hybrid.');
    }
    job.workMode = workMode;
  }
  if (location !== undefined) job.location = String(location).trim();
  if (compensation !== undefined) job.compensation = String(compensation).trim();
  if (openings !== undefined) {
    const parsedOpenings = Number(openings);
    if (!Number.isInteger(parsedOpenings) || parsedOpenings < 1) {
      throw new ApiError(400, 'Openings must be at least 1.');
    }
    job.openings = parsedOpenings;
  }
  if (requiredSkills !== undefined) {
    job.requiredSkills = normalizeSkills(requiredSkills);
  }
  if (eligibility !== undefined) {
    const minCgpa = Number(eligibility.minCgpa ?? job.eligibility.minCgpa);
    if (Number.isNaN(minCgpa) || minCgpa < 0 || minCgpa > 10) {
      throw new ApiError(400, 'Minimum CGPA must be between 0 and 10.');
    }
    const maxBacklogs = Number(eligibility.maxBacklogs ?? job.eligibility.maxBacklogs);
    if (!Number.isInteger(maxBacklogs) || maxBacklogs < 0) {
      throw new ApiError(400, 'Maximum backlogs must be a non-negative integer.');
    }
    job.eligibility = {
      minCgpa: Number(minCgpa.toFixed(2)),
      allowedBranches:
        eligibility.allowedBranches !== undefined
          ? parseBranchList(eligibility.allowedBranches)
          : job.eligibility.allowedBranches,
      graduationYears:
        eligibility.graduationYears !== undefined
          ? parseNumberList(eligibility.graduationYears)
          : job.eligibility.graduationYears,
      maxBacklogs,
    };
  }
  if (deadline !== undefined) {
    const parsedDate = new Date(deadline);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new ApiError(400, 'Invalid deadline date.');
    }
    job.deadline = parsedDate;
  }
  if (status !== undefined && ['open', 'closed'].includes(status)) {
    job.status = status;
  }

  await job.save();
  await job.populate('company', 'companyName industry location website');

  res.json({
    success: true,
    message: 'Opportunity updated successfully.',
    data: { job },
  });
});

/**
 * PATCH /api/jobs/:id/status
 * Toggles job status between open and closed.
 */
const toggleJobStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['open', 'closed'].includes(status)) {
    throw new ApiError(400, 'Status must be "open" or "closed".');
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Opportunity not found.');
  }
  if (String(job.recruiter) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only update status for your own job postings.');
  }

  job.status = status;
  await job.save();

  res.json({
    success: true,
    message: `Opportunity marked as ${status}.`,
    data: { job },
  });
});

/**
 * DELETE /api/jobs/:id
 * Deletes a job posting owned by the authenticated recruiter (and its related applications/analyses).
 */
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Opportunity not found.');
  }
  if (String(job.recruiter) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only delete your own job postings.');
  }

  await Promise.all([
    Application.deleteMany({ job: job._id }),
    ResumeAnalysis.deleteMany({ job: job._id }),
    job.deleteOne(),
  ]);

  res.json({
    success: true,
    message: 'Opportunity and associated applications deleted successfully.',
    data: {},
  });
});

module.exports = {
  createJob,
  getMyJobs,
  listJobs,
  getJobById,
  updateJob,
  toggleJobStatus,
  deleteJob,
};
