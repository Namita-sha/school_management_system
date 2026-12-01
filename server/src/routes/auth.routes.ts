import { Router } from 'express';
import { login, me } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, me); //express runs authenticate first, if it passes then runs me controller

export default router;