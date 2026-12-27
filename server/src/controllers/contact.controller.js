import { Contact } from '../models/Contact.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// POST /api/contact (public)
export const submitContact = catchAsync(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    throw new AppError('Please fill all required fields', 400);
  }
  if (message.trim().length < 10) {
    throw new AppError('Message must be at least 10 characters', 400);
  }

  const contact = await Contact.create({
    name, email, phone, subject, message,
    user: req.user?._id || null,
  });

  res.status(201).json({
    success: true,
    message: 'Message sent! Our team will get back to you within 24 hours.',
    data: { contact },
  });
});

// GET /api/contact/admin/all (Admin)
export const getAllContacts = catchAsync(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const contacts = await Contact.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  // Count by status
  const counts = await Contact.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const statusCounts = {
    new: counts.find(c => c._id === 'new')?.count || 0,
    'in-progress': counts.find(c => c._id === 'in-progress')?.count || 0,
    resolved: counts.find(c => c._id === 'resolved')?.count || 0,
  };

  res.json({ success: true, data: { contacts, statusCounts } });
});

// PUT /api/contact/:id/reply (Admin)
export const replyToContact = catchAsync(async (req, res) => {
  const { adminReply, status } = req.body;

  if (!adminReply || adminReply.trim().length < 3) {
    throw new AppError('Reply message is required', 400);
  }

  const contact = await Contact.findById(req.params.id);
  if (!contact) throw new AppError('Contact message not found', 404);

  contact.adminReply = adminReply;
  contact.repliedAt = new Date();
  if (status) contact.status = status;

  await contact.save();

  // In production, send email to customer here.
  console.log('\n========================================');
  console.log(`📧 REPLY to ${contact.email}`);
  console.log(`Subject: Re: ${contact.subject}`);
  console.log(`Reply: ${adminReply}`);
  console.log('========================================\n');

  res.json({ success: true, message: 'Reply saved successfully', data: { contact } });
});

// PUT /api/contact/:id/status (Admin)
export const updateContactStatus = catchAsync(async (req, res) => {
  const { status } = req.body;
  if (!['new', 'in-progress', 'resolved'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!contact) throw new AppError('Contact message not found', 404);

  res.json({ success: true, data: { contact } });
});

// DELETE /api/contact/:id (Admin)
export const deleteContact = catchAsync(async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) throw new AppError('Contact message not found', 404);
  res.json({ success: true, message: 'Message deleted' });
});