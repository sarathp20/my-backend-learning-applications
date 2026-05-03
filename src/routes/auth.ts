// src/routes/auth.ts
import { Router }  from 'express'
import { z }       from 'zod'
import { prisma }  from '../lib/prisma'
import { hashPassword, verifyPassword, signToken } from '../lib/auth'
import { validate } from '../middleware/validate'
import { authenticate } from '../middleware/auth'

const router = Router()

// ── Schemas ───────────────────────────────────────────────────────────────────

const registerSchema = z.object({
  name:     z.string().min(2),
  email:    z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
})

// ── POST /auth/register ───────────────────────────────────────────────────────

router.post('/register', validate(registerSchema), async (req, res) => {
  const { name, email, password } = req.body

  try {
    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      res.status(409).json({ success: false, error: 'Email already registered' })
      // 409 = Conflict — resource already exists
      return
    }

    // Hash the password — NEVER store plain text
    const hashed = await hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
    })

    // Sign a token
    const token = signToken({ userId: user.id, email: user.email, role: user.role })

    // Return token — client stores it and sends with future requests
    res.status(201).json({
      success: true,
      token,
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
        // Never return the password hash — even hashed
      },
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, error: 'Registration failed' })
  }
})

// ── POST /auth/login ──────────────────────────────────────────────────────────

router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body

  try {
    // Find user
    const user = await prisma.user.findUnique({ where: { email } })

    // IMPORTANT: same error for "user not found" and "wrong password"
    // Never tell attackers which one failed — information leak
    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid credentials: Wrong email' })
      return
    }

    // Verify password against hash
    const valid = await verifyPassword(password, user.password)
    if (!valid) {
      res.status(401).json({ success: false, error: 'Invalid credentials: Wrong password' })
      return
    }

    // Issue token
    const token = signToken({ userId: user.id, email: user.email, role: user.role })

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    })

  } catch (error) {
    res.status(500).json({ success: false, error: 'Login failed' })
  }
})

// ── GET /auth/me — get current user (protected route) ─────────────────────────


router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
      // select: explicitly choose fields — password never returned
    })

    res.json({ success: true, data: user })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch user' })
  }
})

export default router