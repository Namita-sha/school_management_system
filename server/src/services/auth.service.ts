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

  return { token, user: { id: user.id, uid: user.uid, role: user.role } };
};