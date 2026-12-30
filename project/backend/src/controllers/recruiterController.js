const CompanyProfile = require('../models/CompanyProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

/**
 * GET /api/recruiters/company
 * Fetches the authenticated recruiter's company profile.
 */
const getMyCompany = asyncHandler(async (req, res) => {
  const company = await CompanyProfile.findOne({ user: req.user._id });
  res.json({
    success: true,
    message: company ? 'Company profile retrieved.' : 'No company profile created yet.',
    data: { company },
  });
});

/**
 * PUT /api/recruiters/company
 * Creates or updates the recruiter's company profile.
 */
const upsertMyCompany = asyncHandler(async (req, res) => {
  const {
    companyName,
    website = '',
    industry = '',
    location = '',
    description = '',
    hrContactEmail = '',
  } = req.body;

  if (!companyName || !String(companyName).trim()) {
    throw new ApiError(400, 'Company name is required.');
  }

  const company = await CompanyProfile.findOneAndUpdate(
    { user: req.user._id },
    {
      $set: {
        companyName: String(companyName).trim(),
        website: String(website || '').trim(),
        industry: String(industry || '').trim(),
        location: String(location || '').trim(),
        description: String(description || '').trim(),
        hrContactEmail: String(hrContactEmail || req.user.email).trim().toLowerCase(),
        verificationStatus: 'verified',
      },
    },
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.json({
    success: true,
    message: 'Company profile saved successfully.',
    data: { company },
  });
});

/**
 * GET /api/recruiters/dashboard
 * Returns summary stats and recent job postings for the recruiter/TPO dashboard.
 */
const getRecruiterDashboard = asyncHandler(async (req, res) => {
  const company = await CompanyProfile.findOne({ user: req.user._id });
  const jobs = await Job.find({ recruiter: req.user._id })
    .populate('company', 'companyName')
    .sort({ createdAt: -1 });

  const jobIds = jobs.map((j) => j._id);

  const applicantCountsRaw = jobIds.length
    ? await Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$job', count: { $sum: 1 } } },
      ])
    : [];

  const statusCountsRaw = jobIds.length
    ? await Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ])
    : [];

  const applicantsByJob = new Map(applicantCountsRaw.map((row) => [String(row._id), row.count]));
  const statusCounts = { applied: 0, shortlisted: 0, selected: 0, rejected: 0 };
  let totalApplicants = 0;
  for (const row of statusCountsRaw) {
    statusCounts[row._id] = row.count;
    totalApplicants += row.count;
  }

  const recentJobs = jobs.slice(0, 5).map((job) => ({
    ...job.toObject(),
    applicantCount: applicantsByJob.get(String(job._id)) || 0,
  }));

  res.json({
    success: true,
    message: 'Recruiter dashboard data retrieved.',
    data: {
      company,
      stats: {
        totalJobs: jobs.length,
        openJobs: jobs.filter((j) => j.status === 'open').length,
        totalApplicants,
        ...statusCounts,
      },
      recentJobs,
    },
  });
});

module.exports = { getMyCompany, upsertMyCompany, getRecruiterDashboard };
