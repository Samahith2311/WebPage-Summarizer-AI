import { Router } from 'express';

const router = Router();

router.post('/login', (req, res) => {
  // Placeholder for auth
  res.json({ token: 'mock-token', user: { name: 'Demo User' } });
});

router.post('/register', (req, res) => {
  res.json({ message: 'Registration placeholder' });
});

export default router;
