require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const ensureAdmin = require('./utils/ensureAdmin');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const immediateHelpRoutes = require('./routes/immediateHelpRoutes');
const chatRoutes = require('./routes/chatRoutes');
const journalRoutes = require('./routes/journalRoutes');
const reportRoutes = require('./routes/reportRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const adminRoutes = require('./routes/adminRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Basic rate limiting, tightened further on the immediate-help gateway below
const generalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use('/api', generalLimiter);

const immediateHelpLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 60 });
app.use('/api/immediate-help', immediateHelpLimiter);

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'CareCompanion API' }));

app.use('/api/auth', authRoutes);
app.use('/api/immediate-help', immediateHelpRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  await ensureAdmin(); // creates/refreshes the admin@gmail.com / admin@1000 account
  app.listen(PORT, () => console.log(`[CareCompanion API] Listening on port ${PORT}`));
})();

module.exports = app;
