"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/projects.ts
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
// GET /projects — all projects from DB
router.get('/', async (_req, res) => {
    try {
        const projects = await prisma_1.prisma.project.findMany({
            orderBy: { featured: 'desc' }, // featured projects first
        });
        res.json({ success: true, count: projects.length, data: projects });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch projects' });
    }
});
// GET /projects/:id
router.get('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        res.status(400).json({ success: false, error: 'Invalid ID' });
        return;
    }
    try {
        const project = await prisma_1.prisma.project.findUnique({
            where: { id },
        });
        if (!project) {
            res.status(404).json({ success: false, error: 'Project not found' });
            return;
        }
        res.json({ success: true, data: project });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch project' });
    }
});
// POST /projects — create a new project
const projectSchema = zod_1.z.object({
    title: zod_1.z.string().min(1),
    description: zod_1.z.string().min(1),
    tags: zod_1.z.array(zod_1.z.string()),
    github: zod_1.z.string().url().optional(),
    featured: zod_1.z.boolean().optional(),
});
router.post('/', async (req, res) => {
    const result = projectSchema.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({
            success: false,
            errors: result.error.issues.map(i => ({
                field: i.path[0], message: i.message,
            })),
        });
        return;
    }
    try {
        const project = await prisma_1.prisma.project.create({
            data: result.data,
        });
        res.status(201).json({ success: true, data: project });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Failed to create project' });
    }
});
exports.default = router;
