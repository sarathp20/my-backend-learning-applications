"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.requireRole = requireRole;
const auth_1 = require("../lib/auth");
function authenticate(req, res, next) {
    // Token comes in the Authorization header: "Bearer <token>"
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1]; // get the part after "Bearer "
    if (!token) {
        res.status(401).json({ success: false, error: 'No token provided' });
        return;
    }
    try {
        const payload = (0, auth_1.verifyToken)(token);
        req.user = payload; // attach to request — available in all route handlers
        next();
    }
    catch {
        res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
}
// Authorization — check role
function requireRole(role) {
    return (req, res, next) => {
        if (req.user?.role !== role) {
            res.status(403).json({ success: false, error: 'Insufficient permissions' });
            return;
        }
        next();
    };
}
