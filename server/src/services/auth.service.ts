import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User, UserRole } from '../models/User';
import { ApiError } from '../utils/ApiError';

export const loginUser = async (uid: string, password: string, portal: UserRole) => {
  const user = await User.findOne({ uid: uid.toLowerCase().trim() }).select('+passwordHash');
                            //first doc that matches uid                + means include it as weel as normal fields, because we set select:false in schema for passwordHash
  const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!user || !passwordOk || !user.isActive || user.role !== portal) {//last makes student not enter through admin page
    throw new ApiError(401, 'Invalid credentials');
  }


  const token = jwt.sign({ userId: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: '15m',
  });

return {
  token,
  user: { id: user.id, uid: user.uid, role: user.role, mustChangePassword: user.mustChangePassword },
};
};

//It finds the person by ID, and if they're gone, says 401. It returns only the safe fields.
export const getMe = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(401, 'Authentication required');
 return { id: user.id, uid: user.uid, role: user.role, mustChangePassword: user.mustChangePassword };
};


// Changes the password of an already logged-in user.
// Called by the controller with: the user's id (from req.user), the typed current password, and the typed new password.
// Returns nothing on success. Any failure throws an ApiError, and errorHandler turns it into the HTTP reply.
export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Authentication required');
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters');
  }
  if (newPassword === currentPassword) {
    throw new ApiError(400, 'New password must be different from the current one');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.mustChangePassword = false;
  await user.save();
};