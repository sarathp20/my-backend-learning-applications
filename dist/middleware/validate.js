"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
// Generic middleware factory — pass any Zod schema, get a middleware back
function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            res.status(400).json({
                success: false,
                errors: result.error.issues.map(e => ({
                    field: e.path[0],
                    message: e.message,
                })),
            });
            return;
        }
        // Attach validated data to req so the route handler can use it
        req.body = result.data;
        next();
    };
}
