import mongoose from 'mongoose';

const loginActivitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, required: true },
    name: { type: String },
    ip: { type: String, default: 'Unknown' },
    userAgent: { type: String },
    device: { type: String, enum: ['Desktop', 'Mobile', 'Tablet', 'Unknown'], default: 'Unknown' },
    browser: { type: String, default: 'Unknown' },
    os: { type: String, default: 'Unknown' },
    status: { type: String, enum: ['success', 'failed'], default: 'success' },
    loginAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

loginActivitySchema.index({ user: 1, loginAt: -1 });
loginActivitySchema.index({ loginAt: -1 });

export const LoginActivity = mongoose.model('LoginActivity', loginActivitySchema);