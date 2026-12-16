import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { detail, overview, setClassTeacher } from '../controllers/classOverview.controller';

const router = Router();

router.use(authenticate, authorize('principal'));

router.get('/', overview);
router.get('/:classId', detail);
router.put('/:classId/teacher', setClassTeacher);

export default router;