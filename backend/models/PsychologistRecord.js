const mongoose = require('mongoose');

/**
 * Private practitioner notes. Visible ONLY to the authoring psychologist
 * and Admins — enforced in controllers/middleware, never exposed to the client.
 */
const psychologistRecordSchema = new mongoose.Schema(
  {
    psychologist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    note: { type: String, required: true },
    sessionDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

psychologistRecordSchema.index({ psychologist: 1, client: 1 });

module.exports = mongoose.model('PsychologistRecord', psychologistRecordSchema);
