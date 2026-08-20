const express = require('express');
const {
  updateSettings,
  clearHistory,
  deleteMyAccount,
  getInbox,
  toggleAvailability,
  addPrivateRecord,
  getPrivateRecords,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { allowRoles } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect);

router.patch('/settings', updateSettings);
router.delete('/clear-history', clearHistory);
router.delete('/me', deleteMyAccount);
router.get('/inbox', getInbox);

router.patch('/availability', allowRoles('PSYCHOLOGIST'), toggleAvailability);
router.post('/records', allowRoles('PSYCHOLOGIST'), addPrivateRecord);
router.get('/records/:clientId', allowRoles('PSYCHOLOGIST'), getPrivateRecords);

module.exports = router;
