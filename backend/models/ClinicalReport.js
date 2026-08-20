const mongoose = require('mongoose');

const clinicalReportSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    generatedFromSessions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ChatSession' }],
    summary: { type: String, required: true }, // AI-synthesized clinical/summary report
    riskLevel: { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'ACUTE'], default: 'LOW' },
    tags: [{ type: String }],
    // Sharing / export controls
    sharedWithPsychologist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    permissionResearch: { type: Boolean, default: false }, // anonymized-data-for-research flag
    isDownloadable: { type: Boolean, default: true },
    pdfUrl: { type: String, default: null },
    // Psychologist "Request Report" workflow
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    requestStatus: {
      type: String,
      enum: ['NONE', 'PENDING', 'APPROVED', 'DENIED'],
      default: 'NONE',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ClinicalReport', clinicalReportSchema);
