import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
    
    // If user is logged in
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    
    status: { type: String, enum: ['new', 'in-progress', 'resolved'], default: 'new' },
    adminReply: { type: String, default: null },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Contact = mongoose.model('Contact', contactSchema);