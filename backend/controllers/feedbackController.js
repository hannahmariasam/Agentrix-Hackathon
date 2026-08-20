const asyncHandler = require('express-async-handler');
const Feedback = require('../models/Feedback');

/* @route POST /api/feedback  body: { subject, message, relatedTo } */
const submitFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.create({
    submitterRole: req.user ? req.user.role : 'ANONYMOUS',
    subject: req.body.subject,
    message: req.body.message,
    relatedTo: req.body.relatedTo || 'PLATFORM',
  });
  // Note: no submitter identity stored — true anonymity by design.
  res.status(201).json({ message: 'Thank you for your feedback.', id: feedback._id });
});

module.exports = { submitFeedback };
