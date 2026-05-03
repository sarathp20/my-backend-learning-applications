"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/contact.ts
const express_1 = require("express");
const zod_1 = require("zod");
const validate_1 = require("../middleware/validate");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
const contactSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Invalid email address'),
    message: zod_1.z.string().min(10, 'Message must be at least 10 characters'),
});
// POST /contact — save submission to database
router.post('/', (0, validate_1.validate)(contactSchema), async (req, res) => {
    const { name, email, message } = req.body;
    try {
        // Save to PostgreSQL via Prisma
        const contact = await prisma_1.prisma.contact.create({
            data: { name, email, message },
        });
        res.status(201).json({
            success: true,
            data: contact, // returns the created record including id + createdAt
        });
    }
    catch (error) {
        console.error('Database error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to save message',
        });
    }
});
// GET /contact — retrieve all submissions (you'd protect this with auth later)
router.get('/', async (_req, res) => {
    try {
        const contacts = await prisma_1.prisma.contact.findMany({
            orderBy: { createdAt: 'desc' }, // newest first
        });
        res.json({
            success: true,
            count: contacts.length,
            data: contacts,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch messages' });
    }
});
exports.default = router;
