import { Router } from 'express';
import { list, create, getById } from '../controllers/exerciseController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', list);
router.post('/', create);
router.get('/:id', getById);

export default router;
