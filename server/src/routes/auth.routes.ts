import { Router } from 'express';
import { changePasswordHandler,login, me } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, me); //express runs authenticate first, if it passes then runs me controller
router.patch('/change-password', authenticate, changePasswordHandler); //authenticate first then change password

export default router;