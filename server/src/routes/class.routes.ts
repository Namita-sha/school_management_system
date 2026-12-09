import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { list } from '../controllers/class.controller';

const router = Router();

router.use(authenticate);

router.get('/', list);

export default router;