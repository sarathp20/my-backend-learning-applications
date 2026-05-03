// src/middleware/validate.ts
import { Request, Response, NextFunction } from 'express'
import { ZodSchema } from 'zod'

// Generic middleware factory — pass any Zod schema, get a middleware back
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues.map(e => ({
          field:   e.path[0],
          message: e.message,
        })),
      })
      return
    }

    // Attach validated data to req so the route handler can use it
    req.body = result.data
    next()
  }
}