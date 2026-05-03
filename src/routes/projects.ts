// src/routes/projects.ts
import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
// src/routes/projects.ts — update POST route
import { authenticate, requireRole } from '../middleware/auth'

const router = Router()

// Only authenticated users can create projects
router.post('/', authenticate, async (req, res) => {
  const result = projectSchema.safeParse(req.body)

  if (!result.success) {
    res.status(400).json({
      success: false,
      errors: result.error.issues.map(i => ({
        field: i.path[0], message: i.message,
      })),
    })
    return
  }

  try {
    const project = await prisma.project.create({
      data: result.data,
    })
    res.status(201).json({ success: true, data: project })
  } catch (error) {
    console.error('Database error:', error)
    res.status(500).json({ success: false, error: 'Failed to create project' })
  }
})

// Only admins can delete
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  // Only reaches here if authenticated AND role === ADMIN
})

// GET /projects — all projects from DB
router.get('/', async (_req, res) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { featured: 'desc' }, // featured projects first
    })
    res.json({ success: true, count: projects.length, data: projects })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch projects' })
  }
})

// GET /projects/:id
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)

  if (isNaN(id)) {
    res.status(400).json({ success: false, error: 'Invalid ID' })
    return
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id },
    })

    if (!project) {
      res.status(404).json({ success: false, error: 'Project not found' })
      return
    }

    res.json({ success: true, data: project })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch project' })
  }
})

// POST /projects — create a new project
const projectSchema = z.object({
  title:       z.string().min(1),
  description: z.string().min(1),
  tags:        z.array(z.string()),
  github:      z.string().url().optional(),
  featured:    z.boolean().optional(),
})

router.post('/', async (req, res) => {
  const result = projectSchema.safeParse(req.body)

  if (!result.success) {
    res.status(400).json({
      success: false,
      errors: result.error.issues.map(i => ({
        field: i.path[0], message: i.message,
      })),
    })
    return
  }

  try {
    const project = await prisma.project.create({
      data: result.data,
    })
    res.status(201).json({ success: true, data: project })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create project' })
  }
})

export default router