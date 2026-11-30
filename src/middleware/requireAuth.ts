import type { Request, Response, NextFunction } from 'express';

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.session.vetId) {
    return res.sendStatus(401);
  }
  next();
}