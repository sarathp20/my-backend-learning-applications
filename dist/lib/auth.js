"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.signToken = signToken;
exports.verifyToken = verifyToken;
// src/lib/auth.ts
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const SECRET = process.env.JWT_SECRET;
// ── Password hashing ──────────────────────────────────────────────────────────
// Hash a plain password before saving to DB
// bcrypt is slow BY DESIGN — makes brute force attacks expensive
// saltRounds: 10 = 2^10 = 1024 iterations
async function hashPassword(plain) {
    return bcryptjs_1.default.hash(plain, 10);
}
// Compare plain password against stored hash
async function verifyPassword(plain, hashed) {
    return bcryptjs_1.default.compare(plain, hashed);
}
// Create a signed token — expires in 7 days
function signToken(payload) {
    return jsonwebtoken_1.default.sign(payload, SECRET, { expiresIn: '7d' });
}
// Verify and decode a token
// Returns payload if valid, throws if expired or tampered
function verifyToken(token) {
    return jsonwebtoken_1.default.verify(token, SECRET);
}
