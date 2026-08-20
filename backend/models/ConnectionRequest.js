const mongoose = require('mongoose');

const connectionRequestSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    psychologist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'ENDED'],
      default: 'PENDING',
    },
    clientRating: {
      score: { type: Number, min: 1, max: 5, default: null },
      comment: { type: String, default: null },
      // Visible ONLY to the specific psychologist and Admins - enforced at controller level.
    },
    scheduledSessions: [
      {
        timeslot: Date,
        confirmedEmailSentAt: Date,
        status: { type: String, enum: ['PROPOSED', 'CONFIRMED', 'CANCELLED'], default: 'PROPOSED' },
      },
    ],
  },
  { timestamps: true }
);

connectionRequestSchema.index({ client: 1, psychologist: 1 }, { unique: true });

module.exports = mongoose.model('ConnectionRequest', connectionRequestSchema);
