const express = require('express');
const {
  listAvailablePsychologists,
  listNearbyClinics,
  requestConnection,
  respondToConnection,
  scheduleSession,
  rateConnection,
} = require('../controllers/connectionController');
const { protect } = require('../middleware/auth');
const { allowRoles } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/available-psychologists', protect, allowRoles('CLIENT'), listAvailablePsychologists);
router.get('/nearby-clinics', protect, allowRoles('CLIENT'), listNearbyClinics);
router.post('/request', protect, allowRoles('CLIENT'), requestConnection);
router.patch('/:id/respond', protect, allowRoles('PSYCHOLOGIST'), respondToConnection);
router.post('/:id/schedule', protect, allowRoles('PSYCHOLOGIST'), scheduleSession);
router.post('/:id/rate', protect, allowRoles('CLIENT'), rateConnection);

module.exports = router;
