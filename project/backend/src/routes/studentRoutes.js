const express = require('express');
const {
  getMyProfile,
  upsertMyProfile,
  uploadMyResume,
  getMyResume,
  downloadResume,
  getStudentDashboard,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

// Download works for both student (own resume) and recruiter (own job applicant's resume)
router.get('/resume/download', authorize('student', 'recruiter'), downloadResume);

router.get('/dashboard', authorize('student'), getStudentDashboard);
router.get('/profile', authorize('student'), getMyProfile);
router.put('/profile', authorize('student'), upsertMyProfile);
router.post('/resume', authorize('student'), uploadResume.single('resume'), uploadMyResume);
router.get('/resume', authorize('student'), getMyResume);

module.exports = router;
