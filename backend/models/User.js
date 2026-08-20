const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const options = { discriminatorKey: 'role', collection: 'users', timestamps: true };

/* ----------------------------- BASE USER ----------------------------- */
const baseOptions = { discriminatorKey: 'role', timestamps: true };

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: { type: String, required: true, minlength: 8, select: false },
    contactNumber: { type: String, trim: true },
    role: {
      type: String,
      required: true,
      enum: ['CLIENT', 'PSYCHOLOGIST', 'CLINIC', 'ADMIN'],
    },
    isVerified: { type: Boolean, default: false }, // used by PSYCHOLOGIST/CLINIC
    isFirstLogin: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: false },
    language: { type: String, default: 'en' },
    inbox: [
      {
        message: String,
        type: { type: String, enum: ['SYSTEM', 'CONNECTION', 'REPORT', 'ADMIN', 'ALERT'], default: 'SYSTEM' },
        isRead: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  baseOptions
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model('User', userSchema);

/* ------------------------------ CLIENT -------------------------------- */
const clientSchema = new mongoose.Schema({
  age: {
    type: Number,
    required: true,
    validate: {
      validator: (v) => v >= 18,
      message: 'Registration is restricted to individuals 18 years of age or older.',
    },
  },
  emergencyContactNumber: { type: String, required: true, trim: true },
  isConsultingElsewhere: { type: Boolean, default: false },
  wantsPersonalizedTherapist: { type: Boolean, default: false },
  consents: {
    locationAccess: { type: Boolean, default: false },
    shareReportWithPsychologist: { type: Boolean, default: false },
    anonymizedResearchUse: { type: Boolean, default: false },
    notifyEmergencyContactInCrisis: { type: Boolean, default: false },
  },
  journalPasswordHash: { type: String, required: true, select: false },
  assignedPsychologist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
  },
});

clientSchema.index({ location: '2dsphere' });

clientSchema.pre('save', async function (next) {
  if (!this.isModified('journalPasswordHash')) return next();
  const salt = await bcrypt.genSalt(12);
  this.journalPasswordHash = await bcrypt.hash(this.journalPasswordHash, salt);
  next();
});

clientSchema.methods.compareJournalPassword = async function (candidate) {
  return bcrypt.compare(candidate, this.journalPasswordHash);
};

const Client = User.discriminator('CLIENT', clientSchema);

/* --------------------------- PSYCHOLOGIST ------------------------------ */
const psychologistSchema = new mongoose.Schema({
  address: { type: String, trim: true },
  qualifications: [{ type: String }],
  licenseNumber: { type: String, trim: true },
  licenseDocumentUrl: { type: String }, // uploaded certificate file
  clinicAffiliation: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  isAvailable: { type: Boolean, default: false },
  connectedClients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  ratings: [
    {
      client: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      score: { type: Number, min: 1, max: 5 },
      comment: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  averageRating: { type: Number, default: 0 },
});

const Psychologist = User.discriminator('PSYCHOLOGIST', psychologistSchema);

/* ------------------------------ CLINIC --------------------------------- */
const clinicSchema = new mongoose.Schema({
  address: { type: String, trim: true },
  licenseDetails: { type: String },
  licenseDocumentUrl: { type: String },
  affiliatedPsychologists: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
  },
});

clinicSchema.index({ location: '2dsphere' });

const Clinic = User.discriminator('CLINIC', clinicSchema);

/* ------------------------------- ADMIN ---------------------------------- */
const adminSchema = new mongoose.Schema({
  permissionsLevel: { type: String, enum: ['SUPER', 'STANDARD'], default: 'STANDARD' },
});

const Admin = User.discriminator('ADMIN', adminSchema);

module.exports = { User, Client, Psychologist, Clinic, Admin };
