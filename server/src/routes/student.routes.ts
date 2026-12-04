import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { list, update, setActive, remove, restore, removePermanently } from '../controllers/student.controller';

const router = Router();

router.use(authenticate, authorize('principal'));

router.get('/', list);
router.patch('/:id', update);
router.patch('/:id/active', setActive);
router.patch('/:id/restore', restore);
router.delete('/:id', remove);
router.delete('/:id/permanent', removePermanently);

export default router;