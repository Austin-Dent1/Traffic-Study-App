import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const JWT_SECRET = 'kh-traffic-study-secret-2024';

export interface AuthRequest extends Request {
  user?: { userId: number; username: string };
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  try {
    const token = header.slice(7);
    req.user = jwt.verify(token, JWT_SECRET) as { userId: number; username: string };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
}
