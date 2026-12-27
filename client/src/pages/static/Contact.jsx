import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Phone, MapPin, Loader2, Send, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios.js';

const schema = z.object({
  name: z.string().min(2, 'Name is required').max(60),
  email: z.string().email('Valid email required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid mobile number').optional().or(z.literal('')),
  subject: z.string().min(3, 'Subject required').max(100),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000),
});

const Contact = () => {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ 
    resolver: zodResolver(schema) 
  });

  const onSubmit = async (values) => {
    setError('');
    try {
      await api.post('/contact', values);
      setSuccess(true);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message');
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900">Message Sent!</h1>
        <p className="text-slate-600 mt-2 mb-6">Thank you for reaching out. Our team will get back to you within 24 hours.</p>
        <button onClick={() => setSuccess(false)} className="btn-primary">Send Another Message</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Get in Touch</h1>
        <p className="text-slate-600">Have a question or need help? We'd love to hear from you.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="card p-6 text-center">
          <div className="bg-brand-50 p-3 rounded-full w-fit mx-auto mb-3"><Mail className="h-6 w-6 text-brand-600" /></div>
          <h3 className="font-bold text-slate-900 mb-1">Email</h3>
          <p className="text-sm text-slate-600">support@electrohub.com</p>
        </div>
        <div className="card p-6 text-center">
          <div className="bg-brand-50 p-3 rounded-full w-fit mx-auto mb-3"><Phone className="h-6 w-6 text-brand-600" /></div>
          <h3 className="font-bold text-slate-900 mb-1">Phone</h3>
          <p className="text-sm text-slate-600">+91 98765 43210</p>
        </div>
        <div className="card p-6 text-center">
          <div className="bg-brand-50 p-3 rounded-full w-fit mx-auto mb-3"><MapPin className="h-6 w-6 text-brand-600" /></div>
          <h3 className="font-bold text-slate-900 mb-1">Visit Us</h3>
          <p className="text-sm text-slate-600">123 Electronics Market, New Delhi</p>
        </div>
      </div>

      <div className="card p-6 sm:p-8 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-slate-900 mb-5">Send Us a Message</h2>

        {error && <div className="bg-red-50 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name *</label>
              <input className="input" {...register('name')} placeholder="Your name" />
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Email *</label>
              <input className="input" type="email" {...register('email')} placeholder="you@example.com" />
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Phone (optional)</label>
              <input className="input" {...register('phone')} placeholder="10-digit mobile" />
              {errors.phone && <p className="error-text">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="label">Subject *</label>
              <input className="input" {...register('subject')} placeholder="e.g. Order issue" />
              {errors.subject && <p className="error-text">{errors.subject.message}</p>}
            </div>
          </div>

          <div>
            <label className="label">Message *</label>
            <textarea className="input" rows={5} {...register('message')} placeholder="Describe your issue or question..." />
            {errors.message && <p className="error-text">{errors.message.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <><Send className="h-4 w-4" /> Send Message</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;