let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  const twilio = require('twilio');
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

/**
 * sendSMS({ to, body }) — used by the Emergency Safety Automation Trigger
 * to alert a client's registered Emergency Contact.
 */
const sendSMS = async ({ to, body }) => {
  if (!twilioClient) {
    console.warn('[sendSMS] Twilio not configured — skipping actual send:', body, '->', to);
    return { skipped: true };
  }
  return twilioClient.messages.create({
    body,
    from: process.env.TWILIO_FROM_NUMBER,
    to,
  });
};

module.exports = sendSMS;
