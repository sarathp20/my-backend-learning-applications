// src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../lib/auth'

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number
        email:  string
        role:   string
      }
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  // Token comes in the Authorization header: "Bearer <token>"
  const authHeader = req.headers.authorization
  const token      = authHeader?.split(' ')[1] // get the part after "Bearer "

  if (!token) {
    res.status(401).json({ success: false, error: 'No token provided' })
    return
  }

  try {
    const payload = verifyToken(token)
    req.user = payload  // attach to request — available in all route handlers
    next()
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired token' })
  }
}

// Authorization — check role
export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      res.status(403).json({ success: false, error: 'Insufficient permissions' })
      return
    }
    next()
  }
}