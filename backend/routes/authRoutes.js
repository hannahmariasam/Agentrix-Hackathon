const express = require('express');
const { registerClient, registerProvider, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register/client', registerClient);
router.post('/register/:role', registerProvider); // role = 'psychologist' | 'clinic'
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
