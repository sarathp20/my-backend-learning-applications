// src/lib/auth.ts
import jwt      from 'jsonwebtoken'
import bcrypt   from 'bcryptjs'

const SECRET = process.env.JWT_SECRET!

// ── Password hashing ──────────────────────────────────────────────────────────

// Hash a plain password before saving to DB
// bcrypt is slow BY DESIGN — makes brute force attacks expensive
// saltRounds: 10 = 2^10 = 1024 iterations
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10)
}

// Compare plain password against stored hash
export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed)
}

// ── JWT ───────────────────────────────────────────────────────────────────────

interface TokenPayload {
  userId: number
  email:  string
  role:   string
}

// Create a signed token — expires in 7 days
export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

// Verify and decode a token
// Returns payload if valid, throws if expired or tampered
export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, SECRET) as TokenPayload
}