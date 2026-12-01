import {NextFunction, Request, Response} from 'express';
import jwt from 'jsonwebtoken';
import {env} from '../config/env';
import {User} from '../models/User';
import {ApiError} from '../utils/ApiError';

export const authenticate = async (
    req: Request,
    _res: Response, 
    next: NextFunction
): Promise<void> => {
    const header = req.headers.authorization;
    if(!header || !header.startsWith('Bearer ')) {
        throw new ApiError(401, 'Authorization required');
    }
    const token = header.slice(7); //cuts off first 7 characters(bearer and spaces)

    let payload: jwt.JwtPayload;
    try {
        payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    } catch (err) {
        throw new ApiError(401, 'Invalid token');
    }
    const user = await User.findById(payload.userId);
    if(!user || !user.isActive) {
        throw new ApiError(401, 'User not found or inactive');
    }
    req.user = {
        userId: user.id,
        role: user.role //from database, not from token, so user cannot change role in token and get access to other portal
    };
    next();//passcontrol forward
};