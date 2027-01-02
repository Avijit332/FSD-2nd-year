const express = require('express');
const {
  applyToJob,
  getMyApplications,
  getApplicantsForJob,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

// Student application routes
router.post('/', authorize('student'), uploadResume.single('resume'), applyToJob);
router.get('/mine', authorize('student'), getMyApplications);

// Recruiter applicant management routes
router.get('/job/:jobId', authorize('recruiter'), getApplicantsForJob);
router.patch('/:id/status', authorize('recruiter'), updateApplicationStatus);

module.exports = router;
