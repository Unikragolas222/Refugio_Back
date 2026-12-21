import { Router, type Request, type Response } from 'express';
import { Dog } from '../models/Dog.ts';
import { requireAuth } from '../middleware/requireAuth.ts';
import { Breed } from '../models/Breed.ts';
import { getDogImage } from '../api/dogApi.ts';

const router = Router();

router.post('/', requireAuth, async (req: Request, res: Response) => {
  const breed = await Breed.findById(req.body.breed);
  const image = await getDogImage(breed?.name ?? '', breed?.apiName ?? undefined);
  const dog = await Dog.create({ ...req.body, image });
  res.status(201).json(dog);
});

router.post('/', requireAuth, async (req: Request, res: Response) => {
  const dog = await Dog.create(req.body);
  res.status(201).json(dog);
});

// Solo se ejecuta una vez, para los perros que ya tienes sin foto
router.post('/assign-images', requireAuth, async (req: Request, res: Response) => {
  const dogs = await Dog.find({ image: null });
  for (const dog of dogs) {
    const breed = await Breed.findById(dog.breed);
    dog.image = await getDogImage(breed?.name ?? '', breed?.apiName ?? undefined);
    await dog.save();
  }
  res.json({ updated: dogs.length });
});

router.get('/:id', async (req: Request, res: Response) => {
  const dog = await Dog.findById(req.params.id).populate('breed vet');
  if (!dog) return res.sendStatus(404);
  res.json(dog);
});

router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  const dog = await Dog.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate('breed vet');
  if (!dog) return res.sendStatus(404);
  res.json(dog);
});

export default router;