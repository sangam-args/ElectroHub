import { verifyAccessToken } from '../utils/token.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

export const protect = catchAsync(async (req, res, next) => {
  let token;
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) token = auth.split(' ')[1];

  if (!token) return next(new AppError('Not authenticated', 401));

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    return next(new AppError('Invalid or expired token', 401));
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    return next(new AppError('User no longer exists or inactive', 401));
  }

  req.user = user;
  next();
});

export const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action', 403));
  }
  next();
};