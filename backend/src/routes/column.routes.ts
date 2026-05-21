import { Router } from 'express';
import {
  getColumns,
  createColumn,
  updateColumn,
  deleteColumn
} from '../controllers/column.controller.js'; // ⚠️ Extension .js requise en ESM

const router = Router();

// 🔹 GET /api/columns?boardId=xxx → Liste les colonnes d'un board
router.get('/', getColumns);

// 🔹 POST /api/columns → Crée une nouvelle colonne
router.post('/', createColumn);

// 🔹 PUT /api/columns/:id → Met à jour une colonne
router.put('/:id', updateColumn);

// 🔹 DELETE /api/columns/:id → Supprime une colonne
router.delete('/:id', deleteColumn);

export default router;