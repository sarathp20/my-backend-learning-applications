// src/routes/contact.ts
import { Router } from 'express'
import { z } from 'zod'
import { validate } from '../middleware/validate'
import { prisma } from '../lib/prisma'

const router = Router()

const contactSchema = z.object({
  name:    z.string().min(2,  'Name must be at least 2 characters'),
  email:   z.string().email('Invalid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactBody = z.infer<typeof contactSchema>

// POST /contact — save submission to database
router.post('/', validate(contactSchema), async (req, res) => {
  const { name, email, message } = req.body as ContactBody

  try {
    // Save to PostgreSQL via Prisma
    const contact = await prisma.contact.create({
      data: { name, email, message },
    })

    res.status(201).json({  // 201 = Created (more precise than 200 for new records)
      success: true,
      data:    contact,     // returns the created record including id + createdAt
    })

  } catch (error) {
    console.error('Database error:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to save message',
    })
  }
})

// GET /contact — retrieve all submissions (you'd protect this with auth later)
router.get('/', async (_req, res) => {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { createdAt: 'desc' }, // newest first
    })

    res.json({
      success: true,
      count:   contacts.length,
      data:    contacts,
    })

  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch messages' })
  }
})

export default router