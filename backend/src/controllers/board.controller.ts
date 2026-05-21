import type { Request, Response } from 'express';
import { Board } from '../models/Board.js';

export const getBoards = async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;
    const filter = userId ? { userId } : {};

    const boards = await Board.find(filter).sort({ createdAt: -1 }).lean();

    res.status(200).json({ success: true, count: boards.length, data: boards });
  } catch (error) {
    console.error('❌ getBoards error:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur lors de la récupération des boards' });
  }
};

export const getBoardById = async (req: Request, res: Response) => {
  try {
    const board = await Board.findById(req.params.id).lean();
    if (!board) {
      res.status(404).json({ success: false, message: 'Board introuvable' });
      return;
    }
    res.status(200).json({ success: true, data: board });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

export const createBoard = async (req: Request, res: Response) => {
  try {
    const { title } = req.body;
    if (!title) {
      res.status(400).json({ success: false, message: 'Le titre est requis' });
      return;
    }
    const board = await new Board({ title }).save();
    res.status(201).json({ success: true, data: board });
  } catch (error) {
    console.error('❌ createBoard ERROR:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

export const updateBoard = async (req: Request, res: Response) => {
  try {
    const board = await Board.findByIdAndUpdate(
      req.params.id,
      { title: req.body.title },
      { new: true, runValidators: true }
    );
    if (!board) {
      res.status(404).json({ success: false, message: 'Board introuvable' });
      return;
    }
    res.status(200).json({ success: true, data: board });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

export const deleteBoard = async (req: Request, res: Response) => {
  try {
    const board = await Board.findByIdAndDelete(req.params.id);
    if (!board) {
      res.status(404).json({ success: false, message: 'Board introuvable' });
      return;
    }
    res.status(200).json({ success: true, message: 'Board supprimé' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};