import express from 'express';
import { query, validationResult } from 'express-validator';
import { getDashboardSummary } from '../db.js';
import { requireRole } from '../middleware/auth.js';
import { Roles } from '../utils/roles.js';

const router = express.Router();

router.get('/summary',
  requireRole([Roles.ANALYST, Roles.ADMIN]),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { from, to } = req.query;
    const summary = await getDashboardSummary({ from, to });
    res.json(summary);
  }
);

export default router;
