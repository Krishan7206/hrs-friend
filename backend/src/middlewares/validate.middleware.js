const { ZodError } = require('zod');
const { errorResponse } = require('../utils/apiResponse.util');

/**
 * Middleware factory for Zod schema validation.
 * Usage: validate(schema, 'body' | 'query' | 'params')
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const data = source === 'body' ? req.body : source === 'query' ? req.query : req.params;
      const parsed = schema.parse(data);

      if (source === 'body') req.body = parsed;
      else if (source === 'query') req.validatedQuery = parsed;
      else req.params = parsed;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return errorResponse(res, {
          statusCode: 422,
          message: 'Validation failed',
          errors,
        });
      }
      next(error);
    }
  };
};

module.exports = { validate };
