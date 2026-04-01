import jwt from 'jsonwebtoken';
import { getUserById } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

export const signToken = (user) => {
  return jwt.sign({ id: user.id, username: user.username, role: user.role, status: user.status }, JWT_SECRET, {
    expiresIn: '8h'
  });
};

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await getUserById(payload.id);
    if (!user) {
      return res.status(401).json({ error: 'Invalid token user' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'User is inactive' });
    }
    req.user = { id: user.id, username: user.username, role: user.role, status: user.status };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token', details: err.message });
  }
};

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(500).json({ error: 'Authentication middleware was not applied' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role' });
    }
    next();
  };
};
