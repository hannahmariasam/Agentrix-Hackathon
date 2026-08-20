const express = require('express');
const { sendImmediateHelpMessage } = require('../controllers/immediateHelpController');

const router = express.Router();

// No auth required — public first-aid gateway
router.post('/message', sendImmediateHelpMessage);

module.exports = router;
