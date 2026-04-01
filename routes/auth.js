import express from 'express';
import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';
import { getUserByUsername } from '../db.js';
import { signToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/login',
  body('username').isString().notEmpty(),
  body('password').isString().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;
    const user = await getUserByUsername(username);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'User is inactive' });
    }

    const token = signToken(user);
    return res.json({ token, user: { id: user.id, username: user.username, role: user.role, status: user.status } });
  }
);

export default router;
