import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { myClasses, myStudents, mySubjects } from '../controllers/teacherPortal.controller';

const router = Router();

router.use(authenticate, authorize('teacher'));

router.get('/classes', myClasses);
router.get('/students', myStudents);
router.get('/subjects', mySubjects);

export default router;