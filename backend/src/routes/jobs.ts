import { Router } from 'express';
import prisma from '../services/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

/**
 * Get all active jobs
 */
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { company, type, search } = req.query;

    const where: any = { active: true };

    if (company) {
      where.company = { contains: company as string, mode: 'insensitive' };
    }

    if (type) {
      where.type = type;
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json({ jobs });
  } catch (error) {
    next(error);
  }
});

/**
 * Get job by ID
 */
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ job });
  } catch (error) {
    next(error);
  }
});

export default router;






