import { Router } from 'express';
import {
  getHolidays,
  addHoliday,
  editHoliday,
  removeHoliday,
} from '../controllers/holiday.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', authorize('principal', 'teacher', 'student'), getHolidays);
router.post('/', authorize('principal'), addHoliday);
router.put('/:id', authorize('principal'), editHoliday);
router.delete('/:id', authorize('principal'), removeHoliday);

export default router;