import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import {
  createAdmissionHandler,
  list,
  approve,
  reject,
} from '../controllers/admission.controller';

const router = Router();

// Public: a parent applies without an account
router.post('/', createAdmissionHandler);

// Principal only: guards are written on each route
router.get('/', authenticate, authorize('principal'), list);
router.patch('/:id/approve', authenticate, authorize('principal'), approve);
router.patch('/:id/reject', authenticate, authorize('principal'), reject);

export default router;