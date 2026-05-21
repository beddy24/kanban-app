import { Router } from 'express';
import {
  getCards,
  createCard,
  updateCard,
  deleteCard,
  moveCard
} from '../controllers/card.controller.js';

const router = Router();

router.get('/', getCards);
router.post('/', createCard);
router.put('/:id', updateCard);
router.delete('/:id', deleteCard);
router.patch('/:id/move', moveCard); // 🔹 Endpoint dédié au drag & drop

export default router;