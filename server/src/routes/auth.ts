import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import getDb from '../db';
import { JWT_SECRET } from '../middleware/auth';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body as { username: string; password: string };

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const user = getDb().prepare('SELECT * FROM users WHERE username = ?').get(username) as
    | { id: number; username: string; password: string }
    | undefined;

  if (!user || !bcrypt.compareSync(password, user.password as string)) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: '8h',
  });

  res.json({ token, username: user.username });
});

export default router;
