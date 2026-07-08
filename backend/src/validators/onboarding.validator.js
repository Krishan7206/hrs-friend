const { z } = require('zod');

const advanceStageSchema = z.object({
  notes: z.string().max(500).optional(),
  performedBy: z.string().optional(),
});

const failStageSchema = z.object({
  failureReason: z.string().min(1, 'Failure reason is required').max(500),
  notes: z.string().max(500).optional(),
});

const retryStageSchema = z.object({
  notes: z.string().max(500).optional(),
});

module.exports = { advanceStageSchema, failStageSchema, retryStageSchema };
