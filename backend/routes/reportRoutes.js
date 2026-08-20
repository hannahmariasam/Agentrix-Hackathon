const express = require('express');
const {
  generateReport,
  getMyReports,
  downloadReport,
  shareReport,
  requestReportAccess,
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { allowRoles } = require('../middleware/roleCheck');

const router = express.Router();

router.post('/generate', protect, allowRoles('CLIENT'), generateReport);
router.get('/mine', protect, allowRoles('CLIENT'), getMyReports);
router.get('/:id/download', protect, allowRoles('CLIENT'), downloadReport);
router.post('/:id/share', protect, allowRoles('CLIENT'), shareReport);
router.post('/:clientId/request', protect, allowRoles('PSYCHOLOGIST'), requestReportAccess);

module.exports = router;
