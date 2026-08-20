const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatSession', required: true },
    sender: { type: String, enum: ['USER', 'AI'], required: true },
    content: { type: String, required: true },
    // Real-time safety classification tag produced by the AI safety classifier
    distressTag: {
      score: { type: Number, min: 0, max: 100, default: 0 }, // 0 = calm, 100 = acute crisis
      category: {
        type: String,
        enum: ['NONE', 'PANIC', 'SUICIDAL_IDEATION', 'SELF_HARM', 'PSYCHOSIS', 'SHOCK', 'RAGE', 'GENERAL_DISTRESS'],
        default: 'NONE',
      },
      isAcute: { type: Boolean, default: false }, // triggers Emergency Safety Automation
    },
  },
  { timestamps: true }
);

const chatSessionSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isImmediateHelp: { type: Boolean, default: false }, // ephemeral pre-login first-aid session
    immediateHelpCategory: {
      type: String,
      enum: ['Panic', 'Suicidal Thoughts', 'Self Harm Urge', 'Psychosis', 'Sudden Shock', 'Rage', null],
      default: null,
    },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
    highestDistressScore: { type: Number, default: 0 },
    emergencyTriggered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
const Message = mongoose.model('Message', messageSchema);

module.exports = { ChatSession, Message };
