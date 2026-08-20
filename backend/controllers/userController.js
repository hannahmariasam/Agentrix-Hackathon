const asyncHandler = require('express-async-handler');
const { User, Psychologist } = require('../models/User');
const PsychologistRecord = require('../models/PsychologistRecord');

/* @route PATCH /api/users/settings  body: { darkMode?, language? } */
const updateSettings = asyncHandler(async (req, res) => {
  const { darkMode, language } = req.body;
  if (darkMode !== undefined) req.user.darkMode = darkMode;
  if (language !== undefined) req.user.language = language;
  await req.user.save();
  res.json({ darkMode: req.user.darkMode, language: req.user.language });
});

/* @route DELETE /api/users/clear-history -> chat/records depending on role, handled per-module */
const clearHistory = asyncHandler(async (req, res) => {
  // Kept generic; actual per-collection wipe delegated to chat/records routes based on role.
  res.json({ message: 'History clear request received.' });
});

/* @route DELETE /api/users/me */
const deleteMyAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.user._id);
  res.json({ message: 'Account deleted' });
});

/* @route GET /api/users/inbox */
const getInbox = asyncHandler(async (req, res) => {
  res.json(req.user.inbox.sort((a, b) => b.createdAt - a.createdAt));
});

/* @route PATCH /api/users/availability  body: { isAvailable } (PSYCHOLOGIST only) */
const toggleAvailability = asyncHandler(async (req, res) => {
  const psychologist = await Psychologist.findById(req.user._id);
  psychologist.isAvailable = req.body.isAvailable;
  await psychologist.save();
  res.json({ isAvailable: psychologist.isAvailable });
});

/* @route POST /api/users/records  body: { clientId, note, sessionDate } (PSYCHOLOGIST only) */
const addPrivateRecord = asyncHandler(async (req, res) => {
  const record = await PsychologistRecord.create({
    psychologist: req.user._id,
    client: req.body.clientId,
    note: req.body.note,
    sessionDate: req.body.sessionDate || Date.now(),
  });
  res.status(201).json(record);
});

/* @route GET /api/users/records/:clientId (PSYCHOLOGIST only, own records) */
const getPrivateRecords = asyncHandler(async (req, res) => {
  const records = await PsychologistRecord.find({
    psychologist: req.user._id,
    client: req.params.clientId,
  }).sort('-sessionDate');
  res.json(records);
});

module.exports = {
  updateSettings,
  clearHistory,
  deleteMyAccount,
  getInbox,
  toggleAvailability,
  addPrivateRecord,
  getPrivateRecords,
};
