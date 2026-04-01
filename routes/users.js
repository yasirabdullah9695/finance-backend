import express from 'express';
import bcrypt from 'bcrypt';
import { body, param, validationResult } from 'express-validator';
import { getUserByUsername, createUser, getAllUsers, getUserById, updateUser } from '../db.js';
import { requireRole } from '../middleware/auth.js';
import { Roles } from '../utils/roles.js';

const router = express.Router();

router.use(requireRole([Roles.ADMIN]));

router.post('/',
  body('username').isString().notEmpty(),
  body('password').isString().isLength({ min: 6 }),
  body('role').isIn([Roles.VIEWER, Roles.ANALYST, Roles.ADMIN]),
  body('status').isIn(['active', 'inactive']),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { username, password, role, status } = req.body;
    const exists = await getUserByUsername(username);
    if (exists) return res.status(409).json({ error: 'User already exists' });

    const hashed = bcrypt.hashSync(password, 10);
    const user = await createUser({ username, password: hashed, role, status });
    res.status(201).json({ id: user.id, username: user.username, role: user.role, status: user.status, createdAt: user.createdAt, updatedAt: user.updatedAt });
  }
);

router.get('/', async (req, res) => {
  const users = await getAllUsers();
  res.json(users.map((u) => ({ id: u.id, username: u.username, role: u.role, status: u.status, createdAt: u.createdAt, updatedAt: u.updatedAt })));
});

router.put('/:id',
  param('id').isInt(),
  body('role').optional().isIn([Roles.VIEWER, Roles.ANALYST, Roles.ADMIN]),
  body('status').optional().isIn(['active', 'inactive']),
  body('password').optional().isString().isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const id = Number(req.params.id);
    const existing = await getUserById(id);
    if (!existing) return res.status(404).json({ error: 'User not found' });

    const { role, status, password } = req.body;
    const updates = {};
    if (role) updates.role = role;
    if (status) updates.status = status;
    if (password) updates.password = bcrypt.hashSync(password, 10);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No update fields provided' });
    }

    const updated = await updateUser(id, updates);
    res.json({ id: updated.id, username: updated.username, role: updated.role, status: updated.status, createdAt: updated.createdAt, updatedAt: updated.updatedAt });
  }
);

export default router;
