const express = require('express');
const { startSession, sendMessage, getMessages } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { allowRoles } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, allowRoles('CLIENT'));

router.post('/session', startSession);
router.post('/session/:sessionId/message', sendMessage);
router.get('/session/:sessionId/messages', getMessages);

module.exports = router;
