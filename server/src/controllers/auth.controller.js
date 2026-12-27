import crypto from 'crypto';
import { User } from '../models/User.js';
import { LoginActivity } from '../models/LoginActivity.js';
import { parseUserAgent } from '../utils/parseUserAgent.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import {
  signAccessToken, signRefreshToken, verifyRefreshToken, refreshCookieOptions,
} from '../utils/token.js';
import { sendEmail } from '../utils/sendEmail.js';

const issueTokens = (user) => {
  const payload = { sub: user._id.toString(), role: user.role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
};

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

// Helper: Log login activity
const logLoginActivity = async (req, user, status) => {
  try {
    const ua = req.headers['user-agent'] || '';
    await LoginActivity.create({
      user: user._id,
      email: user.email,
      name: user.name,
      ip: req.ip || req.headers['x-forwarded-for'] || 'Unknown',
      userAgent: ua,
      ...parseUserAgent(ua),
      status,
    });
  } catch (err) {
    console.error('Login activity log failed:', err.message);
  }
};

// 1. Register
export const register = catchAsync(async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (await User.findOne({ email })) throw new AppError('Email already registered', 409);

  const user = await User.create({ name, email, phone, password });
  const { accessToken, refreshToken } = issueTokens(user);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  res.cookie('refreshToken', refreshToken, refreshCookieOptions);
  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user, accessToken },
  });
});

// 2. Login (with activity tracking)
export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil');

  if (!user) throw new AppError('Invalid email or password', 401);
  if (!user.isActive) throw new AppError('Account disabled. Contact support.', 403);

  if (user.lockUntil && user.lockUntil > Date.now()) {
    throw new AppError('Account locked due to failed attempts. Try again later.', 423);
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    // Log failed attempt
    await logLoginActivity(req, user, 'failed');

    user.loginAttempts = (user.loginAttempts || 0) + 1;
    if (user.loginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      user.loginAttempts = 0;
    }
    await user.save({ validateBeforeSave: false });
    throw new AppError('Invalid email or password', 401);
  }

  user.loginAttempts = 0;
  user.lockUntil = undefined;
  user.lastLoginAt = new Date();

  const { accessToken, refreshToken } = issueTokens(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  // Log successful attempt
  await logLoginActivity(req, user, 'success');

  res.cookie('refreshToken', refreshToken, refreshCookieOptions);
  res.json({
    success: true,
    message: 'Logged in successfully',
    data: { user, accessToken },
  });
});

// 3. Refresh
export const refresh = catchAsync(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError('Refresh token missing', 401);

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError('Invalid refresh token', 401);
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.isActive) throw new AppError('User not found or inactive', 401);

  if (!user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
    throw new AppError('Refresh token revoked. Please log in again.', 401);
  }

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
  res.json({ success: true, data: { user, accessToken } });
});

// 4. Logout
export const logout = catchAsync(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      await User.findByIdAndUpdate(decoded.sub, { $unset: { refreshTokenHash: 1 } });
    } catch { /* ignore */ }
  }
  res.clearCookie('refreshToken', { ...refreshCookieOptions, maxAge: undefined });
  res.json({ success: true, message: 'Logged out' });
});

// 5. Get Me
export const me = catchAsync(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// 6. Forgot Password
export const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) throw new AppError('There is no user with this email address', 404);

  const resetToken = crypto.randomBytes(20).toString('hex');

  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  const message = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
      <h2 style="color: #125eff;">Password Reset Request</h2>
      <p>Hello ${user.name},</p>
      <p>You requested a password reset for your ElectroHub account.</p>
      <p>Please click the button below to set a new password. This link is valid for <strong>10 minutes</strong>.</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #125eff; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0;">Reset Password</a>
      <p style="color: #64748b; font-size: 14px;">If you didn't request this, please ignore this email.</p>
    </div>
  `;

  try {
    await sendEmail({
      email: user.email,
      subject: 'ElectroHub - Password Reset Request',
      message,
    });

    res.json({
      success: true,
      message: 'Password reset link sent to your email!',
    });
  } catch (error) {
    console.error('\n❌ REAL EMAIL ERROR:', error);

    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    throw new AppError('There was an error sending the email. Try again later.', 500);
  }
});

// 7. Reset Password
export const resetPassword = catchAsync(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password || password.length < 8) {
    throw new AppError('Password must be at least 8 characters', 400);
  }

  const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) throw new AppError('Invalid or expired password reset token', 400);

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({ success: true, message: 'Password reset successful. You can now login.' });
});