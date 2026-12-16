import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { mySubjects } from '../controllers/studentPortal.controller';

const router = Router();

router.use(authenticate, authorize('student'));

router.get('/subjects', mySubjects);

export default router;