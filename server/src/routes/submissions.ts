import { Router } from 'express';
import getDb from '../db';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, (req: AuthRequest, res) => {
  const submissions = getDb()
    .prepare('SELECT * FROM submissions WHERE user_id = ? ORDER BY submitted_at DESC')
    .all(req.user!.userId);
  res.json(submissions);
});

router.post('/', requireAuth, (req: AuthRequest, res) => {
  const { dxf_name, dxf_size, pdf_name, pdf_size } = req.body;

  if (!dxf_name || !pdf_name) {
    res.status(400).json({ error: 'Missing file information.' });
    return;
  }

  const { lastInsertRowid } = getDb()
    .prepare('INSERT INTO submissions (user_id, dxf_name, dxf_size, pdf_name, pdf_size) VALUES (?, ?, ?, ?, ?)')
    .run(req.user!.userId, dxf_name, dxf_size ?? 0, pdf_name, pdf_size ?? 0);

  const submission = getDb().prepare('SELECT * FROM submissions WHERE id = ?').get(lastInsertRowid);
  res.status(201).json(submission);
});

export default router;
