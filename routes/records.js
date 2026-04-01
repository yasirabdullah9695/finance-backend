import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { getRecords, createRecord, getRecordById, updateRecord, deleteRecord } from '../db.js';
import { requireRole } from '../middleware/auth.js';
import { Roles } from '../utils/roles.js';

const router = express.Router();

router.get('/',
  requireRole([Roles.VIEWER, Roles.ANALYST, Roles.ADMIN]),
  query('type').optional().isIn(['income', 'expense']),
  query('category').optional().isString(),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { type, category, from, to } = req.query;
    const records = await getRecords({ type, category, from, to });
    res.json(records);
  }
);

router.post('/',
  requireRole([Roles.ADMIN]),
  body('amount').isNumeric(),
  body('type').isIn(['income','expense']),
  body('category').isString().notEmpty(),
  body('date').isISO8601(),
  body('notes').optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { amount, type, category, date, notes } = req.body;
    const created = await createRecord({ amount, type, category, date, notes: notes || '' });
    res.status(201).json(created);
  }
);

router.put('/:id',
  requireRole([Roles.ADMIN]),
  param('id').isInt(),
  body('amount').optional().isNumeric(),
  body('type').optional().isIn(['income','expense']),
  body('category').optional().isString().notEmpty(),
  body('date').optional().isISO8601(),
  body('notes').optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const id = Number(req.params.id);
    const existing = await getRecordById(id);
    if (!existing) return res.status(404).json({ error: 'Record not found' });

    const { amount, type, category, date, notes } = req.body;
    const updates = {};
    if (amount !== undefined) updates.amount = amount;
    if (type) updates.type = type;
    if (category) updates.category = category;
    if (date) updates.date = date;
    if (notes !== undefined) updates.notes = notes;

    if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No fields to update' });

    const updated = await updateRecord(id, updates);
    res.json(updated);
  }
);

router.delete('/:id',
  requireRole([Roles.ADMIN]),
  param('id').isInt(),
  async (req, res) => {
    const id = Number(req.params.id);
    const existing = await getRecordById(id);
    if (!existing) return res.status(404).json({ error: 'Record not found' });

    await deleteRecord(id);
    res.status(204).send();
  }
);

export default router;
