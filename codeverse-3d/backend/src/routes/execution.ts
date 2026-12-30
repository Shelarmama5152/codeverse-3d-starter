import { Router } from 'express';
import { z } from 'zod';
import { createJavaExecution } from '../services/javaExecution.js';
const router = Router();
const requestSchema = z.object({ language: z.literal('java'), sourceCode: z.string().min(1).max(12000) });
router.post('/run', async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid execution request', details: parsed.error.flatten() });
  try {
    const result = await createJavaExecution(parsed.data.sourceCode);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Execution provider error:', error);
    return res.status(503).json({ error: 'Java execution service is not configured yet.' });
  }
});
export default router;
