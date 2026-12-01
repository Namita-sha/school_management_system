import { Request, Response } from 'express';
import { loginUser } from '../services/auth.service';
import { UserRole } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { getMe, loginUser } from '../services/auth.service';

const portals: UserRole[] = ['principal', 'teacher', 'student'];

export const login = async (req: Request, res: Response): Promise<void> => {
  const { uid, password, portal } = req.body ?? {};

  if (typeof uid !== 'string' || typeof password !== 'string' || !portals.includes(portal)) {
    throw new ApiError(400, 'uid, password and a valid portal are required');
  }

 const result = await loginUser(uid, password, portal);
 res.json(result);
};

export const me = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const user = await getMe(req.user.userId);
  res.json({ user });
};