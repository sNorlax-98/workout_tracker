import { Router } from 'express';
import {
  volume,
  prs,
  exerciseProgress,
  estimated1rm,
} from '../controllers/statsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/volume', volume);
router.get('/prs', prs);
router.get('/exercise/:exerciseId', exerciseProgress);
router.post('/estimated1rm', estimated1rm);

export default router;
