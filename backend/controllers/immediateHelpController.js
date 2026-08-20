const asyncHandler = require('express-async-handler');
const { classifyDistress, generateChatReply } = require('../services/aiService');

/**
 * No-login-required first-aid chatbot. Ephemeral: nothing is persisted
 * to the database unless the caller is authenticated (see chatController
 * for the logged-in equivalent).
 *
 * @route POST /api/immediate-help/message
 * body: { category?: string, message: string, history?: [{sender, content}] }
 */
const sendImmediateHelpMessage = asyncHandler(async (req, res) => {
  const { category = null, message, history = [] } = req.body;

  if (!message || !message.trim()) {
    res.status(400);
    throw new Error('Message content is required.');
  }

  const distressTag = await classifyDistress(message);

  const reply = await generateChatReply([...history, { sender: 'USER', content: message }], {
    isImmediateHelp: true,
    category,
  });

  res.json({
    reply,
    distressTag,
    // Signal to the frontend to surface crisis resources / hotline prompts
    escalate: distressTag.isAcute,
  });
});

module.exports = { sendImmediateHelpMessage };
