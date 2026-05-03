"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/auth.ts
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../lib/auth");
const validate_1 = require("../middleware/validate");
const auth_2 = require("../middleware/auth");
const router = (0, express_1.Router)();
// ── Schemas ───────────────────────────────────────────────────────────────────
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(1),
});
// ── POST /auth/register ───────────────────────────────────────────────────────
router.post('/register', (0, validate_1.validate)(registerSchema), async (req, res) => {
    const { name, email, password } = req.body;
    try {
        // Check if email already exists
        const existing = await prisma_1.prisma.user.findUnique({ where: { email } });
        if (existing) {
            res.status(409).json({ success: false, error: 'Email already registered' });
            // 409 = Conflict — resource already exists
            return;
        }
        // Hash the password — NEVER store plain text
        const hashed = await (0, auth_1.hashPassword)(password);
        // Create user
        const user = await prisma_1.prisma.user.create({
            data: { name, email, password: hashed },
        });
        // Sign a token
        const token = (0, auth_1.signToken)({ userId: user.id, email: user.email, role: user.role });
        // Return token — client stores it and sends with future requests
        res.status(201).json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                // Never return the password hash — even hashed
            },
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Registration failed' });
    }
});
// ── POST /auth/login ──────────────────────────────────────────────────────────
router.post('/login', (0, validate_1.validate)(loginSchema), async (req, res) => {
    const { email, password } = req.body;
    try {
        // Find user
        const user = await prisma_1.prisma.user.findUnique({ where: { email } });
        // IMPORTANT: same error for "user not found" and "wrong password"
        // Never tell attackers which one failed — information leak
        if (!user) {
            res.status(401).json({ success: false, error: 'Invalid credentials' });
            return;
        }
        // Verify password against hash
        const valid = await (0, auth_1.verifyPassword)(password, user.password);
        if (!valid) {
            res.status(401).json({ success: false, error: 'Invalid credentials' });
            return;
        }
        // Issue token
        const token = (0, auth_1.signToken)({ userId: user.id, email: user.email, role: user.role });
        res.json({
            success: true,
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Login failed' });
    }
});
// ── GET /auth/me — get current user (protected route) ─────────────────────────
router.get('/me', auth_2.authenticate, async (req, res) => {
    try {
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: req.user.userId },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
            // select: explicitly choose fields — password never returned
        });
        res.json({ success: true, data: user });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch user' });
    }
});
exports.default = router;
