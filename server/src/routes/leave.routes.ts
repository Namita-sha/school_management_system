import { Router } from 'express';
import {
  createLeave,
  getMyLeaves,
  removeMyLeave,
  getAllLeaves,
  decideOnLeave,
} from '../controllers/leave.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';

const router = Router();

router.use(authenticate);

router.post('/', authorize('student', 'teacher'), createLeave);
router.get('/me', authorize('student', 'teacher'), getMyLeaves);
router.delete('/:id', authorize('student', 'teacher'), removeMyLeave);
router.get('/', authorize('principal', 'teacher'), getAllLeaves);
router.patch('/:id/decision', authorize('principal', 'teacher'), decideOnLeave);

export default router;
