const express = require('express');
const {
  searchUsers,
  inspectUser,
  deleteUser,
  getOnboardingQueue,
  reviewOnboarding,
  getAllFeedback,
  getResearchReports,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { allowRoles } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, allowRoles('ADMIN'));

router.get('/search', searchUsers);
router.get('/users/:id', inspectUser);
router.delete('/users/:id', deleteUser);
router.get('/onboarding-queue', getOnboardingQueue);
router.patch('/onboarding/:id', reviewOnboarding);
router.get('/feedbacks', getAllFeedback);
router.get('/research-reports', getResearchReports);

module.exports = router;
