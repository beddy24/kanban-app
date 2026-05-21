import type { Request, Response } from 'express';
import { Card } from '../models/Card.js';
import { Types } from 'mongoose';

// 🔹 Helper : valider et convertir un string en ObjectId
const toObjectId = (id: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error('Invalid ObjectId format');
  }
  return new Types.ObjectId(id);
};

// 🃏 GET all cards for a column
export const getCards = async (req: Request, res: Response) => {
  try {
    const { columnId } = req.query;
    
    if (!columnId || typeof columnId !== 'string') {
      return res.status(400).json({ success: false, message: 'columnId requis' });
    }

    const columnObjectId = toObjectId(columnId);
    const cards = await Card.find({ columnId: columnObjectId })
      .sort({ order: 1 })
      .lean();
    
    res.status(200).json({ success: true, count: cards.length, data: cards });
  } catch (error) {
    console.error('❌ getCards error:', error);
    
    if (error instanceof Error && error.message === 'Invalid ObjectId format') {
      return res.status(400).json({ success: false, message: 'Format de columnId invalide' });
    }
    
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ➕ CREATE a new card
export const createCard = async (req: Request, res: Response) => {
  try {
    const { title, description, columnId, labels } = req.body;
    
    if (!title?.trim() || !columnId) {
      return res.status(400).json({ success: false, message: 'title et columnId requis' });
    }

    const columnObjectId = toObjectId(columnId);
    
    // 🔹 Calculer le prochain order dans la colonne
    const lastCard = await Card.findOne({ columnId: columnObjectId })
      .sort({ order: -1 })
      .lean();
    const nextOrder = lastCard ? lastCard.order + 1 : 0;

    const card = await Card.create({
      title: title.trim(),
      description: description?.trim(),
      columnId: columnObjectId,
      order: nextOrder,
      labels: labels?.filter((l: string) => l.trim()) || []
    });

    res.status(201).json({ success: true, data: card });
  } catch (error) {
    console.error('❌ createCard error:', error);
    
    if (error instanceof Error && error.message === 'Invalid ObjectId format') {
      return res.status(400).json({ success: false, message: 'Format de columnId invalide' });
    }
    
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ✏️ UPDATE a card (title, description, labels, order)
export const updateCard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, labels, order } = req.body;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ success: false, message: 'id requis' });
    }

    const cardObjectId = toObjectId(id);
    
    // 🔹 Préparation des champs à mettre à jour
    const updateData: Partial<typeof req.body> = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description?.trim();
    if (labels !== undefined) updateData.labels = labels.filter((l: string) => l.trim());
    if (order !== undefined) updateData.order = order;

    const card = await Card.findByIdAndUpdate(
      cardObjectId,
      updateData,
      { new: true, runValidators: true, lean: true }
    );

    if (!card) {
      return res.status(404).json({ success: false, message: 'Carte introuvable' });
    }

    res.status(200).json({ success: true, data: card });
  } catch (error) {
    console.error('❌ updateCard error:', error);
    
    if (error instanceof Error && error.message === 'Invalid ObjectId format') {
      return res.status(400).json({ success: false, message: 'Format d\'id invalide' });
    }
    
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// 🗑️ DELETE a card
export const deleteCard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ success: false, message: 'id requis' });
    }

    const cardObjectId = toObjectId(id);
    const card = await Card.findByIdAndDelete(cardObjectId);
    
    if (!card) {
      return res.status(404).json({ success: false, message: 'Carte introuvable' });
    }

    // 🔹 Optionnel : réorganiser les orders restants dans la colonne
    await Card.updateMany(
      { columnId: card.columnId, order: { $gt: card.order } },
      { $inc: { order: -1 } }
    );

    res.status(200).json({ success: true, message: 'Carte supprimée' });
  } catch (error) {
    console.error('❌ deleteCard error:', error);
    
    if (error instanceof Error && error.message === 'Invalid ObjectId format') {
      return res.status(400).json({ success: false, message: 'Format d\'id invalide' });
    }
    
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// 🔄 MOVE a card (drag & drop : change column and/or order)
export const moveCard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { columnId, newIndex } = req.body; // newIndex = position dans la nouvelle colonne (0-based)

    if (!id || columnId === undefined || newIndex === undefined || typeof id !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'id, columnId et newIndex requis' 
      });
    }

    const cardObjectId = toObjectId(id);
    const newColumnObjectId = toObjectId(columnId);
    const targetIndex = Math.max(0, Math.floor(newIndex));

    // 🔹 Récupérer la carte actuelle
    const card = await Card.findById(cardObjectId);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Carte introuvable' });
    }

    const oldColumnId = card.columnId;
    const oldOrder = card.order;

    // 🔹 Cas 1 : Déplacement dans la MÊME colonne → réorganisation locale
    if (oldColumnId.toString() === newColumnObjectId.toString()) {
      if (targetIndex > oldOrder) {
        // Déplacement vers le bas : décaler les cartes intermédiaires vers le haut
        await Card.updateMany(
          { columnId: newColumnObjectId, order: { $gt: oldOrder, $lte: targetIndex } },
          { $inc: { order: -1 } }
        );
      } else {
        // Déplacement vers le haut : décaler les cartes intermédiaires vers le bas
        await Card.updateMany(
          { columnId: newColumnObjectId, order: { $gte: targetIndex, $lt: oldOrder } },
          { $inc: { order: 1 } }
        );
      }
      card.order = targetIndex;
      await card.save();
    } 
    // 🔹 Cas 2 : Déplacement vers une AUTRE colonne
    else {
      // 1. Libérer l'espace dans l'ancienne colonne
      await Card.updateMany(
        { columnId: oldColumnId, order: { $gt: oldOrder } },
        { $inc: { order: -1 } }
      );

      // 2. Faire de la place dans la nouvelle colonne à la position cible
      await Card.updateMany(
        { columnId: newColumnObjectId, order: { $gte: targetIndex } },
        { $inc: { order: 1 } }
      );

      // 3. Mettre à jour la carte
      card.columnId = newColumnObjectId;
      card.order = targetIndex;
      await card.save();
    }

    // 🔹 Retourner la carte mise à jour + les colonnes affectées pour refresh frontend
    const updatedCard = await Card.findById(cardObjectId).lean();
    
    res.status(200).json({ 
      success: true, 
      data: updatedCard,
      affectedColumns: [oldColumnId.toString(), newColumnObjectId.toString()]
    });
  } catch (error) {
    console.error('❌ moveCard error:', error);
    
    if (error instanceof Error && error.message === 'Invalid ObjectId format') {
      return res.status(400).json({ success: false, message: 'Format d\'id invalide' });
    }
    
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};