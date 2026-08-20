const asyncHandler = require('express-async-handler');
const ClinicalReport = require('../models/ClinicalReport');
const { ChatSession, Message } = require('../models/ChatSession');
const { Client } = require('../models/User');
const { synthesizeReport } = require('../services/aiService');

/* @route POST /api/reports/generate  body: { sessionIds: [] } */
const generateReport = asyncHandler(async (req, res) => {
  const { sessionIds } = req.body;
  const sessions = await ChatSession.find({ _id: { $in: sessionIds }, client: req.user._id });
  const sessionIdList = sessions.map((s) => s._id);

  const messages = await Message.find({ session: { $in: sessionIdList } }).sort('createdAt').lean();
  const { summary, riskLevel, tags } = await synthesizeReport(messages);

  const client = await Client.findById(req.user._id);

  const report = await ClinicalReport.create({
    client: req.user._id,
    generatedFromSessions: sessionIdList,
    summary,
    riskLevel,
    tags,
    permissionResearch: client.consents.anonymizedResearchUse,
    sharedWithPsychologist: client.consents.shareReportWithPsychologist ? client.assignedPsychologist : null,
  });

  res.status(201).json(report);
});

/* @route GET /api/reports/mine */
const getMyReports = asyncHandler(async (req, res) => {
  const reports = await ClinicalReport.find({ client: req.user._id }).sort('-createdAt');
  res.json(reports);
});

/* @route GET /api/reports/:id/download -> returns data for PDF export on the frontend */
const downloadReport = asyncHandler(async (req, res) => {
  const report = await ClinicalReport.findOne({ _id: req.params.id, client: req.user._id });
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }
  if (!report.isDownloadable) {
    res.status(403);
    throw new Error('This report is not available for download.');
  }
  res.json(report); // frontend renders this into a PDF via its export utility
});

/* @route POST /api/reports/:id/share  body: { psychologistId } */
const shareReport = asyncHandler(async (req, res) => {
  const report = await ClinicalReport.findOne({ _id: req.params.id, client: req.user._id });
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }
  report.sharedWithPsychologist = req.body.psychologistId;
  report.requestStatus = 'APPROVED';
  await report.save();
  res.json(report);
});

/**
 * Psychologist-initiated request when no explicit permission exists yet.
 * Dispatches a permission request to both the Client and Admin (via inbox).
 * @route POST /api/reports/:clientId/request
 */
const requestReportAccess = asyncHandler(async (req, res) => {
  const { clientId } = req.params;
  const client = await Client.findById(clientId);
  if (!client) {
    res.status(404);
    throw new Error('Client not found');
  }

  let report = await ClinicalReport.findOne({ client: clientId, sharedWithPsychologist: null }).sort('-createdAt');
  if (!report) {
    res.status(404);
    throw new Error('No report available yet for this client.');
  }

  report.requestedBy = req.user._id;
  report.requestStatus = 'PENDING';
  await report.save();

  client.inbox.push({
    message: `Report requested by Dr. ${req.user.fullName}`,
    type: 'REPORT',
  });
  await client.save();

  res.json({ message: 'Report access request sent to client and admin.', report });
});

module.exports = { generateReport, getMyReports, downloadReport, shareReport, requestReportAccess };
