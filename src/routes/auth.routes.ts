import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcrypt';
import { Vet } from '../models/Vet.ts';
import { requireAuth } from '../middleware/requireAuth.ts';

interface LoginBody {
  email: string;
  password: string;
}

interface RegisterBody extends LoginBody {
  name: string;
  specialty?: string;
}

const router = Router();

async function postRegister(req: Request, res: Response) {
  const { name, email, password, specialty } = req.body as RegisterBody;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Faltan campos' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const vet = await Vet.create({ name, email, password: hash, specialty });
    res.status(201).json({ id: vet._id });
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000) {
      return res.status(409).json({ error: 'Ese email ya está registrado' });
    }
    throw err;
  }
}

async function postLogout(req: Request, res: Response) {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'No se pudo cerrar sesión' });
    }
    res.clearCookie('connect.sid');
    res.sendStatus(204);
  });
}

async function postLogin(req: Request, res: Response) {
  const { email, password } = req.body as LoginBody;

  if (!email || !password) {
    return res.status(400).json({ error: 'Faltan campos' });
  }

  const vet = await Vet.findOne({ email }).select('+password');
  if (!vet) return res.sendStatus(401);

  const valid = await bcrypt.compare(password, vet.password);
  if (!valid) return res.sendStatus(401);

  req.session.vetId = vet.id;
  res.json({ loggedIn: true });
}

async function getProfile(req: Request, res: Response) {
  const vet = await Vet.findById(req.session.vetId);
  res.json(vet);
}

router.post('/register', postRegister);
router.post('/login', postLogin);
router.get('/profile', requireAuth, getProfile);
router.post('/logout', postLogout);

export default router;
