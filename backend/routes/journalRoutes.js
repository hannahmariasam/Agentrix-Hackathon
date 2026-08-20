const express = require('express');
const { unlockJournal, generateJournalEntry } = require('../controllers/journalController');
const { protect } = require('../middleware/auth');
const { allowRoles } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, allowRoles('CLIENT'));

router.post('/unlock', unlockJournal);
router.post('/generate', generateJournalEntry);

module.exports = router;
