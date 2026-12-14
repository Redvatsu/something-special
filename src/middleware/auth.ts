import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateAdminUser } from '../db/queries.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  adminRecord?: {
    id: number;
    uid: string;
    email: string;
    isAdmin: boolean;
  };
}

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email ?? '';
    if (!email) {
      res.status(403).json({ error: 'Forbidden: Verified email required' });
      return;
    }

    const adminUser = await getOrCreateAdminUser(decoded.uid, email);
    if (!adminUser.isAdmin) {
      res.status(403).json({ error: 'Forbidden: Only the creator can access this dashboard' });
      return;
    }

    req.user = decoded;
    req.adminRecord = adminUser;
    next();
  } catch (error) {
    console.error('Error verifying admin Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};
