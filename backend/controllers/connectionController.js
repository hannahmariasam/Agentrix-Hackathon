const asyncHandler = require('express-async-handler');
const ConnectionRequest = require('../models/ConnectionRequest');
const { Psychologist, Clinic, Client } = require('../models/User');
const sendEmail = require('../utils/sendEmail');

/* @route GET /api/connections/available-psychologists */
const listAvailablePsychologists = asyncHandler(async (req, res) => {
  const psychologists = await Psychologist.find({ isAvailable: true, isVerified: true })
    .select('-password -ratings.comment')
    .sort('-averageRating');
  res.json(psychologists);
});

/* @route GET /api/connections/nearby-clinics?lng=&lat=&radiusKm= */
const listNearbyClinics = asyncHandler(async (req, res) => {
  const { lng, lat, radiusKm = 15 } = req.query;
  if (!lng || !lat) {
    res.status(400);
    throw new Error('lng and lat query params are required.');
  }
  const clinics = await Clinic.find({
    isVerified: true,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(radiusKm) * 1000,
      },
    },
  }).select('-password');
  res.json(clinics);
});

/* @route POST /api/connections/request  body: { psychologistId } */
const requestConnection = asyncHandler(async (req, res) => {
  const { psychologistId } = req.body;

  const existing = await ConnectionRequest.findOne({ client: req.user._id, psychologist: psychologistId });
  if (existing) {
    res.status(400);
    throw new Error('A connection request already exists with this psychologist.');
  }

  const request = await ConnectionRequest.create({ client: req.user._id, psychologist: psychologistId });

  const psychologist = await Psychologist.findById(psychologistId);
  psychologist.inbox.push({ message: `Client ${req.user.fullName} wants to connect`, type: 'CONNECTION' });
  await psychologist.save();

  res.status(201).json(request);
});

/* @route PATCH /api/connections/:id/respond  body: { accept: boolean } */
const respondToConnection = asyncHandler(async (req, res) => {
  const request = await ConnectionRequest.findOne({ _id: req.params.id, psychologist: req.user._id });
  if (!request) {
    res.status(404);
    throw new Error('Connection request not found');
  }

  request.status = req.body.accept ? 'ACCEPTED' : 'REJECTED';
  await request.save();

  if (request.status === 'ACCEPTED') {
    await Client.findByIdAndUpdate(request.client, { assignedPsychologist: request.psychologist });
    await Psychologist.findByIdAndUpdate(request.psychologist, { $addToSet: { connectedClients: request.client } });
  }

  const client = await Client.findById(request.client);
  client.inbox.push({
    message: request.status === 'ACCEPTED' ? 'Connection accepted' : 'Connection request declined',
    type: 'CONNECTION',
  });
  await client.save();

  res.json(request);
});

/* @route POST /api/connections/:id/schedule  body: { timeslot } */
const scheduleSession = asyncHandler(async (req, res) => {
  const request = await ConnectionRequest.findOne({ _id: req.params.id, psychologist: req.user._id });
  if (!request) {
    res.status(404);
    throw new Error('Connection not found');
  }

  request.scheduledSessions.push({ timeslot: req.body.timeslot, status: 'CONFIRMED', confirmedEmailSentAt: new Date() });
  await request.save();

  const client = await Client.findById(request.client);
  await sendEmail({
    to: client.email,
    subject: 'Your session has been scheduled',
    html: `<p>Dr. ${req.user.fullName} has scheduled a session with you on ${new Date(req.body.timeslot).toLocaleString()}.</p>`,
  });

  res.json(request);
});

/* @route POST /api/connections/:id/rate  body: { score, comment } — visible only to that psychologist + Admins */
const rateConnection = asyncHandler(async (req, res) => {
  const request = await ConnectionRequest.findOne({ _id: req.params.id, client: req.user._id });
  if (!request) {
    res.status(404);
    throw new Error('Connection not found');
  }
  request.clientRating = { score: req.body.score, comment: req.body.comment };
  await request.save();

  const psychologist = await Psychologist.findById(request.psychologist);
  psychologist.ratings.push({ client: req.user._id, score: req.body.score, comment: req.body.comment });
  psychologist.averageRating =
    psychologist.ratings.reduce((sum, r) => sum + r.score, 0) / psychologist.ratings.length;
  await psychologist.save();

  res.json({ message: 'Rating submitted' });
});

module.exports = {
  listAvailablePsychologists,
  listNearbyClinics,
  requestConnection,
  respondToConnection,
  scheduleSession,
  rateConnection,
};
