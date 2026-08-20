const asyncHandler = require('express-async-handler');
const JournalEntry = require('../models/JournalEntry');
const { Client } = require('../models/User');
const { ChatSession, Message } = require('../models/ChatSession');
const { synthesizeReport } = require('../services/aiService');

/* @route POST /api/journal/unlock  body: { journalPassword } */
const unlockJournal = asyncHandler(async (req, res) => {
  const { journalPassword } = req.body;
  const client = await Client.findById(req.user._id).select('+journalPasswordHash');

  const match = await client.compareJournalPassword(journalPassword);
  if (!match) {
    res.status(401);
    throw new Error('Incorrect journal password.');
  }

  const entries = await JournalEntry.find({ client: req.user._id }).sort('-createdAt');
  res.json({ unlocked: true, entries });
});

/**
 * Server-side generation job — regenerates a read-only narrative from a
 * session's raw chat history. Never exposes an "edit" route by design.
 * @route POST /api/journal/generate  body: { sessionId }
 */
const generateJournalEntry = asyncHandler(async (req, res) => {
  const { sessionId } = req.body;
  const session = await ChatSession.findOne({ _id: sessionId, client: req.user._id });
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }

  const messages = await Message.find({ session: session._id }).sort('createdAt').lean();
  const { narrative } = await synthesizeReport(messages);

  const entry = await JournalEntry.create({
    client: req.user._id,
    sourceSession: session._id,
    narrative,
    periodStart: session.startedAt,
    periodEnd: session.endedAt || new Date(),
    isLocked: true,
  });

  res.status(201).json(entry);
});

module.exports = { unlockJournal, generateJournalEntry };
