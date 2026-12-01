import {NextFunction, Request, Response} from 'express';
import {UserRole} from '../models/User';
import {ApiError} from '../utils/ApiError';

export const authorize=
(...allowedRoles: UserRole[])=> 
(req: Request, _res: Response, next: NextFunction): void=>{
    if(!req.user ){ //if forgot to autheticate or user is not logged in, req.user will be undefined and we will throw error
        throw new ApiError(401, 'Authentication required');
    }
    if(!allowedRoles.includes(req.user.role)){ //not allowed
        throw new ApiError(403, 'Forbidden');
    }
    next(); 
};