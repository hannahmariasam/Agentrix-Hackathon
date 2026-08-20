const asyncHandler = require('express-async-handler');
const { User, Client, Psychologist, Clinic } = require('../models/User');
const generateToken = require('../utils/generateToken');

/* ------------------------------------------------------------------ */
/* @route  POST /api/auth/register/client                              */
/* ------------------------------------------------------------------ */
const registerClient = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    password,
    age,
    contactNumber,
    emergencyContactNumber,
    isConsultingElsewhere,
    wantsPersonalizedTherapist,
    consents,
    journalPassword,
  } = req.body;

  if (age < 18) {
    res.status(400);
    throw new Error('Registration is restricted to individuals 18 years of age or older.');
  }

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('An account with this email already exists.');
  }

  const client = await Client.create({
    fullName,
    email,
    password,
    role: 'CLIENT',
    age,
    contactNumber,
    emergencyContactNumber,
    isConsultingElsewhere,
    wantsPersonalizedTherapist,
    consents,
    journalPasswordHash: journalPassword, // hashed in pre-save hook
    isVerified: true, // clients don't require admin verification
  });

  res.status(201).json({
    _id: client._id,
    fullName: client.fullName,
    email: client.email,
    role: client.role,
    token: generateToken(client._id, client.role),
  });
});

/* ------------------------------------------------------------------ */
/* @route  POST /api/auth/register/psychologist                        */
/* @route  POST /api/auth/register/clinic                              */
/* ------------------------------------------------------------------ */
const registerProvider = asyncHandler(async (req, res) => {
  const { role } = req.params; // must be 'psychologist' | 'clinic' — nothing else is allowed here

  const roleMap = {
    psychologist: { Model: Psychologist, roleEnum: 'PSYCHOLOGIST' },
    clinic: { Model: Clinic, roleEnum: 'CLINIC' },
  };

  const match = roleMap[role];
  if (!match) {
    res.status(400);
    throw new Error(
      `Unsupported registration role: "${role}". Only "psychologist" and "clinic" can self-register.`
    );
  }
  const { Model, roleEnum } = match;

  const exists = await User.findOne({ email: req.body.email });
  if (exists) {
    res.status(400);
    throw new Error('An account with this email already exists.');
  }

  const provider = await Model.create({
    ...req.body,
    role: roleEnum,
    isVerified: false, // pending admin approval
  });

  res.status(201).json({
    _id: provider._id,
    fullName: provider.fullName,
    email: provider.email,
    role: provider.role,
    isVerified: provider.isVerified,
    message: 'Application submitted. Pending Admin Verification.',
  });
});

/* ------------------------------------------------------------------ */
/* @route  POST /api/auth/login                                        */
/* ------------------------------------------------------------------ */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (['PSYCHOLOGIST', 'CLINIC'].includes(user.role) && !user.isVerified) {
    return res.status(200).json({
      _id: user._id,
      role: user.role,
      isVerified: false,
      message: 'Application submitted. Pending Admin Verification.',
    });
  }

  const firstLogin = user.isFirstLogin;
  if (firstLogin) {
    user.isFirstLogin = false;
    await user.save();
  }

  res.json({
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isFirstLogin: firstLogin, // frontend triggers App Tour when true
    token: generateToken(user._id, user.role),
  });
});

/* ------------------------------------------------------------------ */
/* @route  GET /api/auth/me                                            */
/* ------------------------------------------------------------------ */
const getMe = asyncHandler(async (req, res) => {
  res.json(req.user);
});

module.exports = { registerClient, registerProvider, login, getMe };
