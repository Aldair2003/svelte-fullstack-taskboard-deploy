import { Request, Response, NextFunction } from 'express';
import { auth } from '../utils/firebase';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export async function verifyFirebaseToken(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header) {
      console.error('[Auth] Authorization header missing');
      return res.status(401).json({ message: 'Authorization header missing' });
    }

    const [, token] = header.split(' ');
    if (!token) {
      console.error('[Auth] Invalid authorization header format');
      return res.status(401).json({ message: 'Invalid authorization header' });
    }

    const decoded = await auth.verifyIdToken(token);
    req.userId = decoded.uid;
    next();
  } catch (error) {
    console.error('[Auth] Token verification failed:', (error as Error).message);
    return res.status(401).json({ 
      message: 'Unauthorized', 
      error: (error as Error).message 
    });
  }
}


