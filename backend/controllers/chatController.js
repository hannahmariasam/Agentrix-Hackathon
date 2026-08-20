const asyncHandler = require('express-async-handler');
const { ChatSession, Message } = require('../models/ChatSession');
const { Client } = require('../models/User');
const { classifyDistress, generateChatReply, ACUTE_THRESHOLD } = require('../services/aiService');
const sendSMS = require('../utils/sendSMS');
const sendEmail = require('../utils/sendEmail');

/* @route POST /api/chat/session  -> start a new authenticated chat session */
const startSession = asyncHandler(async (req, res) => {
  const session = await ChatSession.create({ client: req.user._id });
  res.status(201).json(session);
});

/* @route POST /api/chat/session/:sessionId/message */
const sendMessage = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { content } = req.body;

  const session = await ChatSession.findOne({ _id: sessionId, client: req.user._id });
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }

  const distressTag = await classifyDistress(content);

  const userMsg = await Message.create({
    session: session._id,
    sender: 'USER',
    content,
    distressTag,
  });

  if (distressTag.score > session.highestDistressScore) {
    session.highestDistressScore = distressTag.score;
  }

  // Emergency Safety Automation Trigger
  if (distressTag.isAcute && !session.emergencyTriggered) {
    await triggerEmergencyAutomation(req.user._id, distressTag);
    session.emergencyTriggered = true;
  }

  const history = await Message.find({ session: session._id }).sort('createdAt').lean();
  const replyText = await generateChatReply(history, { isImmediateHelp: false });

  const aiMsg = await Message.create({
    session: session._id,
    sender: 'AI',
    content: replyText,
  });

  await session.save();

  res.json({ userMessage: userMsg, aiMessage: aiMsg, distressTag, emergencyTriggered: session.emergencyTriggered });
});

/**
 * Fires the two-part Emergency Safety Automation:
 *   1. SMS/Call alarm to the client's registered Emergency Contact
 *   2. High-priority warning email to their connected Psychologist
 */
async function triggerEmergencyAutomation(clientId, distressTag) {
  const client = await Client.findById(clientId).populate('assignedPsychologist');

  if (client?.consents?.notifyEmergencyContactInCrisis && client.emergencyContactNumber) {
    await sendSMS({
      to: client.emergencyContactNumber,
      body: `CareCompanion Alert: ${client.fullName} may be experiencing an acute mental health crisis (category: ${distressTag.category}). Please check in with them as soon as possible.`,
    });
  }

  if (client?.assignedPsychologist?.email) {
    await sendEmail({
      to: client.assignedPsychologist.email,
      subject: `URGENT: Acute distress flagged for ${client.fullName}`,
      html: `<p><strong>${client.fullName}</strong> has been flagged for acute distress (category: ${distressTag.category}, score: ${distressTag.score}/${ACUTE_THRESHOLD >= 100 ? 100 : 100}). Please review their case as soon as possible.</p>`,
    });
    client.inbox.push({
      message: `High-priority alert sent to your psychologist regarding recent chat activity.`,
      type: 'ALERT',
    });
    await client.save();
  }
}

/* @route GET /api/chat/session/:sessionId/messages */
const getMessages = asyncHandler(async (req, res) => {
  const session = await ChatSession.findOne({ _id: req.params.sessionId, client: req.user._id });
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }
  const messages = await Message.find({ session: session._id }).sort('createdAt');
  res.json(messages);
});

module.exports = { startSession, sendMessage, getMessages };
