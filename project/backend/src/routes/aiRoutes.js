const express = require('express');
const {
  analyzeResume,
  analyzeApplicantResume,
  getMyAnalyses,
  getAiStatus,
} = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/status', getAiStatus);
router.post('/analyze-resume', authorize('student'), analyzeResume);
router.get('/analyses', authorize('student'), getMyAnalyses);
router.post('/analyze-application/:applicationId', authorize('recruiter'), analyzeApplicantResume);

module.exports = router;
