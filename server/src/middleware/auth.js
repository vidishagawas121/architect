import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const ROLE_PERMISSIONS = {
  super_admin: ['*'],
  admin: [
    'dashboard:read',
    'projects:write',
    'services:write',
    'stories:write',
    'enquiries:write',
    'clients:write',
    'team:write',
    'workers:write',
    'suppliers:write',
    'manufacturers:write',
    'materials:write',
    'testimonials:write',
    'careers:write',
    'media:write',
    'cms:write',
    'users:read',
    'logs:read',
  ],
  project_manager: [
    'dashboard:read',
    'projects:write',
    'stories:write',
    'team:read',
    'workers:write',
    'suppliers:read',
    'manufacturers:read',
    'materials:read',
    'clients:read',
    'media:write',
  ],
  enquiry_manager: [
    'dashboard:read',
    'enquiries:write',
    'clients:write',
    'testimonials:write',
    'careers:write',
    'projects:read',
    'materials:read',
  ],
  content_manager: [
    'dashboard:read',
    'projects:write',
    'services:write',
    'stories:write',
    'materials:write',
    'testimonials:write',
    'media:write',
    'cms:write',
  ],
  staff: ['dashboard:read', 'projects:read', 'enquiries:read', 'materials:read'],
};

export const hasPermission = (role, requiredPermission) => {
  const perms = ROLE_PERMISSIONS[role] || [];
  if (perms.includes('*')) return true;
  if (perms.includes(requiredPermission)) return true;
  const [resource, action] = requiredPermission.split(':');
  if (action === 'read' && perms.includes(`${resource}:write`)) return true;
  return false;
};

export const protect = async (req, res, next) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.northway_token) {
      token = req.cookies.northway_token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const secret = (process.env.JWT_SECRET || '').trim();
    if (!secret) {
      return res.status(500).json({ success: false, message: 'Server authentication is not configured' });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid or inactive user account' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.northway_token) {
      token = req.cookies.northway_token;
    }
    const secret = (process.env.JWT_SECRET || '').trim();
    if (token && secret) {
      const decoded = jwt.verify(token, secret);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) req.user = user;
    }
  } catch {
    // Ignore invalid optional token on public routes
  }
  next();
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      });
    }
    next();
  };
};

export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!hasPermission(req.user.role, permission)) {
      return res.status(403).json({
        success: false,
        message: `Insufficient permissions (${permission})`,
      });
    }
    next();
  };
};
