import { Router } from 'express';
import prisma from '../services/prisma';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth';
import { AIMatchingService } from '../services/matching';

const router = Router();

/**
 * Get matches for current student
 */
router.get(
  '/matches',
  authenticate,
  requireRole('STUDENT'),
  async (req: AuthRequest, res, next) => {
    try {
      const matches = await AIMatchingService.getMatches(req.userId!);
      res.json({ matches });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Search alumni with filters
 */
router.get(
  '/search',
  authenticate,
  async (req: AuthRequest, res, next) => {
    try {
      const { query, company, skills, batch } = req.query;

      const where: any = { role: 'ALUMNI' };

      if (company) {
        where.alumniProfile = { company: { contains: company as string, mode: 'insensitive' } };
      }

      if (batch) {
        where.alumniProfile = { ...where.alumniProfile, batch: batch as string };
      }

      if (skills) {
        const skillArray = (skills as string).split(',');
        where.alumniProfile = {
          ...where.alumniProfile,
          skills: { hasSome: skillArray },
        };
      }

      const alumni = await prisma.user.findMany({
        where,
        include: { alumniProfile: true },
        take: 20,
      });

      res.json({ alumni });
    } catch (error) {
      next(error);
    }
  }
);

export default router;

