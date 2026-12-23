import { Router } from 'express';
import {
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/authController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  loginSchema,
  createUserSchema,
  updateProfileSchema,
  changePasswordSchema,
} from '../validators/schemas.js';

export const authRouter = Router();
authRouter.post('/login', validateBody(loginSchema), login);
authRouter.post('/logout', protect, logout);
authRouter.get('/me', protect, getMe);
authRouter.put('/profile', protect, validateBody(updateProfileSchema), updateProfile);
authRouter.put('/password', protect, validateBody(changePasswordSchema), changePassword);

export const userRouter = Router();
userRouter.use(protect);
userRouter.get('/', authorizeRoles('super_admin', 'admin', 'enquiry_manager'), listUsers);
userRouter.post('/', authorizeRoles('super_admin'), validateBody(createUserSchema), createUser);
userRouter.put('/:id', authorizeRoles('super_admin'), updateUser);
userRouter.delete('/:id', authorizeRoles('super_admin'), deleteUser);
