import { Router } from 'express';
import {
  enterMarks,
  getSubjectMarks,
  getStudentMarks,
  getMyMarksRecords,
  getAllMarks,
  getExamNames,
  getExamResults,
  editMark,
  removeMark,
} from '../controllers/marks.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', authorize('principal', 'teacher'), getAllMarks);
router.get('/exams', authorize('principal', 'teacher'), getExamNames);
router.get('/results/:classId', authorize('principal','teacher'), getExamResults);
router.post('/', authorize('principal', 'teacher'), enterMarks);
router.get('/subject/:subjectId', authorize('principal', 'teacher'), getSubjectMarks);
router.get('/student/:studentId', authorize('principal', 'teacher'), getStudentMarks);
router.get('/me', authorize('student'), getMyMarksRecords);
router.put('/:id', authorize('principal', 'teacher'), editMark);
router.delete('/:id', authorize('principal', 'teacher'), removeMark);

export default router;