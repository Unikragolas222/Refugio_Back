import { Router, type Request, type Response } from 'express';
import { Breed } from '../models/Breed.ts';
import { requireAuth } from '../middleware/requireAuth.ts';
import { getApiBreeds } from '../api/dogApi.ts';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const breeds = await Breed.find();
  res.json(breeds);
});

router.post('/', requireAuth, async (req: Request, res: Response) => {
  const breed = await Breed.create(req.body);
  res.status(201).json(breed);
});

router.get('/available', async (req: Request, res: Response) => {
  res.json(await getApiBreeds());
});

router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const breed = await Breed.create(req.body);
    res.status(201).json(breed);
  } catch {
    res.status(400).json({ error: 'Esa raza ya existe' });
  }
});

export default router;