"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const projects_1 = __importDefault(require("./routes/projects"));
const contact_1 = __importDefault(require("./routes/contact"));
const auth_1 = __importDefault(require("./routes/auth"));
const app = (0, express_1.default)();
const PORT = 3001;
// ── Global middleware ─────────────────────────────────────────────────────────
app.use(express_1.default.json());
// ── Routes ───────────────────────────────────────────────────────────────────
app.get('/health', (_, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use('/auth', auth_1.default);
app.use('/projects', projects_1.default);
app.use('/contact', contact_1.default);
// ── 404 handler — catches any unmatched route ─────────────────────────────────
app.use((_, res) => {
    res.status(404).json({ error: 'Route not found' });
});
// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`Server running → http://localhost:${PORT}`);
});
