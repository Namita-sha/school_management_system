import { Router } from 'express';
import {
  enterMarks,
  getSubjectMarks,
  getStudentMarks,
  getMyMarksRecords,
} from '../controllers/marks.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';

const router = Router();

router.use(authenticate);

router.post('/', authorize('principal', 'teacher'), enterMarks);
router.get('/subject/:subjectId', authorize('principal', 'teacher'), getSubjectMarks);
router.get('/student/:studentId', authorize('principal', 'teacher'), getStudentMarks);
router.get('/me', authorize('student'), getMyMarksRecords);

export default router;