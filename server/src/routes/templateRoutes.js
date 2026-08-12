import { Router } from 'express';
import {
  list,
  create,
  getById,
  update,
  remove,
} from '../controllers/templateController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.post('/', create);
router.get('/:id', getById);
router.patch('/:id', update);
router.delete('/:id', remove);

export default router;
