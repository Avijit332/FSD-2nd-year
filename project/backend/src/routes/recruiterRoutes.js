const express = require('express');
const { getMyCompany, upsertMyCompany, getRecruiterDashboard } = require('../controllers/recruiterController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('recruiter'));

router.get('/dashboard', getRecruiterDashboard);
router.get('/company', getMyCompany);
router.put('/company', upsertMyCompany);

module.exports = router;
