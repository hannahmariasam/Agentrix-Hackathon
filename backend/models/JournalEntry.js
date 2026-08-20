const mongoose = require('mongoose');

/**
 * AI-generated journal narrative, articulated from raw chat history.
 * Read-only from the client UI (no update route exposed) — regenerated
 * server-side by the AI summarization job, never edited by the user.
 */
const journalEntrySchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sourceSession: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatSession' },
    narrative: { type: String, required: true }, // structured, AI-articulated text
    periodStart: { type: Date },
    periodEnd: { type: Date },
    // Access is gated behind the separate "AI Journal Password" set at registration,
    // stored hashed on the Client discriminator (journalPasswordHash), not here.
    accessTokenHash: { type: String, select: false }, // optional per-entry vault token
    isLocked: { type: Boolean, default: true },
  },
  { timestamps: true }
);

journalEntrySchema.pre(/^find/, function (next) {
  // Journal entries are never editable via API — enforced additionally at controller level.
  next();
});

module.exports = mongoose.model('JournalEntry', journalEntrySchema);
