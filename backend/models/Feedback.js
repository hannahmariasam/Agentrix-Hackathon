const mongoose = require('mongoose');

/**
 * Anonymous by design: no user reference is stored, so entries cannot
 * be traced back to a submitter even by Admins.
 */
const feedbackSchema = new mongoose.Schema(
  {
    submitterRole: { type: String, enum: ['CLIENT', 'PSYCHOLOGIST', 'ANONYMOUS'], default: 'ANONYMOUS' },
    subject: { type: String, trim: true },
    message: { type: String, required: true },
    relatedTo: { type: String, enum: ['PLATFORM', 'PROVIDER'], default: 'PLATFORM' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
