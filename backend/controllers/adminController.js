const asyncHandler = require('express-async-handler');
const { User, Psychologist, Clinic } = require('../models/User');
const ClinicalReport = require('../models/ClinicalReport');
const Feedback = require('../models/Feedback');

/* @route GET /api/admin/search?query=&role=&sort= */
const searchUsers = asyncHandler(async (req, res) => {
  const { query = '', role, sort = 'alphabetic' } = req.query;

  const filter = {};
  if (role) filter.role = role.toUpperCase();
  if (query) {
    filter.$or = [
      { fullName: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } },
    ];
  }

  const sortMap = {
    alphabetic: { fullName: 1 },
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    rating: { averageRating: -1 },
  };

  const users = await User.find(filter)
    .select('-password')
    .sort(sortMap[sort] || sortMap.alphabetic);

  res.json(users);
});

/* @route GET /api/admin/users/:id -> full entity inspection */
const inspectUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  // Frontend fetches connections/chat history/reports/records/inbox/ratings
  // via their respective endpoints scoped to this userId.
  res.json(user);
});

/* @route DELETE /api/admin/users/:id */
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({ message: 'Account deleted successfully' });
});

/* @route GET /api/admin/onboarding-queue */
const getOnboardingQueue = asyncHandler(async (req, res) => {
  const pending = await User.find({ role: { $in: ['PSYCHOLOGIST', 'CLINIC'] }, isVerified: false }).select('-password');
  res.json(pending);
});

/* @route PATCH /api/admin/onboarding/:id  body: { approve: boolean } */
const reviewOnboarding = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (req.body.approve) {
    user.isVerified = true;
    user.inbox.push({ message: 'Your application has been approved!', type: 'ADMIN' });
  } else {
    user.inbox.push({ message: 'Your application was not approved. Contact support for details.', type: 'ADMIN' });
  }
  await user.save();
  res.json({ message: req.body.approve ? 'Approved' : 'Rejected', user });
});

/* @route GET /api/admin/feedbacks */
const getAllFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.find().sort('-createdAt');
  res.json(feedback);
});

/* @route GET /api/admin/research-reports -> batch export where permissionResearch: true */
const getResearchReports = asyncHandler(async (req, res) => {
  const reports = await ClinicalReport.find({ permissionResearch: true })
    .select('-client') // anonymized: strip direct client reference for the export payload
    .sort('-createdAt');
  res.json(reports);
});

module.exports = {
  searchUsers,
  inspectUser,
  deleteUser,
  getOnboardingQueue,
  reviewOnboarding,
  getAllFeedback,
  getResearchReports,
};
