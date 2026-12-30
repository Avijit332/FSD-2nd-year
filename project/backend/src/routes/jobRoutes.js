const express = require('express');
const {
  createJob,
  getMyJobs,
  listJobs,
  getJobById,
  updateJob,
  toggleJobStatus,
  deleteJob,
} = require('../controllers/jobController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Recruiter-owned routes (defined before /:id so "mine" isn't treated as an ID)
router.get('/mine', protect, authorize('recruiter'), getMyJobs);
router.post('/', protect, authorize('recruiter'), createJob);
router.put('/:id', protect, authorize('recruiter'), updateJob);
router.patch('/:id/status', protect, authorize('recruiter'), toggleJobStatus);
router.delete('/:id', protect, authorize('recruiter'), deleteJob);

// Public / student routes
router.get('/', optionalAuth, listJobs);
router.get('/:id', optionalAuth, getJobById);

module.exports = router;
