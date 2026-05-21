import type { Request, Response } from 'express';
import { Column } from '../models/Column.js';

export const getColumns = async (req: Request, res: Response) => {
  try {
    const { boardId } = req.query;
    if (!boardId || typeof boardId !== 'string') {
      res.status(400).json({ success: false, message: 'boardId requis' });
      return;
    }
    const columns = await Column.find({ boardId }).sort({ order: 1 }).lean();
    res.status(200).json({ success: true, data: columns });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

export const createColumn = async (req: Request, res: Response) => {
  try {
    const { title, boardId } = req.body;
    if (!title || !boardId) {
      res.status(400).json({ success: false, message: 'title et boardId requis' });
      return;
    }
    const count = await Column.countDocuments({ boardId });
    const column = await new Column({ title, boardId, order: count }).save();
    res.status(201).json({ success: true, data: column });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

export const updateColumn = async (req: Request, res: Response) => {
  try {
    const column = await Column.findByIdAndUpdate(
      req.params.id,
      { title: req.body.title },
      { new: true, runValidators: true }
    );
    if (!column) {
      res.status(404).json({ success: false, message: 'Colonne introuvable' });
      return;
    }
    res.status(200).json({ success: true, data: column });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

export const deleteColumn = async (req: Request, res: Response) => {
  try {
    const column = await Column.findByIdAndDelete(req.params.id);
    if (!column) {
      res.status(404).json({ success: false, message: 'Colonne introuvable' });
      return;
    }
    res.status(200).json({ success: true, message: 'Colonne supprimée' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};