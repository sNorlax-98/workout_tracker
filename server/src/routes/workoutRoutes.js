import { Router } from 'express';
import {
  list,
  create,
  getById,
  getActive,
  update,
  complete,
  remove,
} from '../controllers/workoutController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.post('/', create);
// Declared before '/:id' so "active" isn't treated as an id.
router.get('/active', getActive);
router.get('/:id', getById);
router.patch('/:id', update);
router.post('/:id/complete', complete);
router.delete('/:id', remove);

export default router;
