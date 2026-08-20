const express = require('express');
const { submitFeedback } = require('../controllers/feedbackController');

const router = express.Router();

// Open to both anonymous and authenticated callers; identity is never stored.
router.post('/', submitFeedback);

module.exports = router;
