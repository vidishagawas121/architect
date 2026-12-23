import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logActivity } from '../services/activityLogService.js';
import { ROLE_PERMISSIONS } from '../middleware/auth.js';

const formatAuthUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  designation: user.designation || '',
  phone: user.phone || '',
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
  permissions: ROLE_PERMISSIONS[user.role] || [],
});

const getJwtSecret = () => {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (!secret) {
    throw new AppError('Server configuration error: JWT_SECRET is not configured.', 500);
  }
  return secret;
};

const getCookieOptions = () => {
  const sameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase();
  const isSecure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    sameSite,
    secure: sameSite === 'none' ? true : isSecure,
  };
};

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validatedBody;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact Super Admin.', 403);
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);

  res.cookie('northway_token', token, {
    ...getCookieOptions(),
    maxAge: Number(process.env.COOKIE_MAX_AGE_MS || 7 * 24 * 60 * 60 * 1000),
  });

  await logActivity({
    req,
    user,
    action: 'LOGIN',
    module: 'Auth',
    targetId: user._id,
    targetLabel: user.email,
  });

  res.json({
    success: true,
    token,
    user: formatAuthUser(user),
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('northway_token', getCookieOptions());
  if (req.user) {
    await logActivity({
      req,
      action: 'LOGOUT',
      module: 'Auth',
      targetId: req.user._id,
      targetLabel: req.user.email,
    });
  }
  res.json({ success: true, message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: formatAuthUser(req.user),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, designation, phone } = req.validatedBody;
  const normalizedEmail = email.toLowerCase().trim();

  const existingEmailOwner = await User.findOne({
    email: normalizedEmail,
    _id: { $ne: req.user._id },
  })
    .select('_id')
    .lean();

  if (existingEmailOwner) {
    throw new AppError('Another staff account is already using that email address.', 409);
  }

  req.user.name = name.trim();
  req.user.email = normalizedEmail;
  req.user.designation = designation.trim();
  req.user.phone = phone.trim();
  await req.user.save();

  await logActivity({
    req,
    action: 'PROFILE_UPDATE',
    module: 'Auth',
    targetId: req.user._id,
    targetLabel: req.user.email,
  });

  res.json({
    success: true,
    message: 'Profile details updated successfully.',
    user: formatAuthUser(req.user),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validatedBody;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw new AppError('User account not found', 404);

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 401);
  }
  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from your current password.', 400);
  }

  user.password = newPassword;
  await user.save();

  await logActivity({
    req,
    action: 'PASSWORD_CHANGE',
    module: 'Auth',
    targetId: user._id,
    targetLabel: user.email,
  });

  res.json({
    success: true,
    message: 'Password changed successfully.',
  });
});

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: users });
});

export const createUser = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const user = await User.create(data);
  await logActivity({
    req,
    action: 'CREATE',
    module: 'User',
    targetId: user._id,
    targetLabel: `${user.email} (${user.role})`,
  });
  res.status(201).json({ success: true, data: user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };
  const user = await User.findById(id).select('+password');
  if (!user) throw new AppError('User not found', 404);

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.email !== undefined) user.email = String(updates.email).toLowerCase().trim();
  if (updates.role !== undefined) user.role = updates.role;
  if (updates.designation !== undefined) user.designation = updates.designation;
  if (updates.phone !== undefined) user.phone = updates.phone;
  if (updates.isActive !== undefined) user.isActive = updates.isActive;
  if (updates.password !== undefined && updates.password !== '') {
    if (String(updates.password).length < 8) {
      throw new AppError('Password must be at least 8 characters long.', 400);
    }
    user.password = updates.password;
  }

  await user.save();
  await logActivity({
    req,
    action: 'UPDATE',
    module: 'User',
    targetId: user._id,
    targetLabel: user.email,
  });

  res.json({ success: true, data: user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (String(req.user._id) === String(id)) {
    throw new AppError('You cannot delete your own active account', 400);
  }
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError('User not found', 404);
  await logActivity({
    req,
    action: 'DELETE',
    module: 'User',
    targetId: id,
    targetLabel: user.email,
  });
  res.json({ success: true, message: 'User removed' });
});
