import { Router } from 'express';
import prisma from '../services/prisma';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth';
import { TrustService } from '../services/trust';

const router = Router();

/**
 * Get admin dashboard metrics
 */
router.get(
  '/metrics',
  authenticate,
  requireRole('ADMIN'),
  async (req: AuthRequest, res, next) => {
    try {
      // Referral stats
      const totalReferrals = await prisma.referral.count();
      const referralsByStatus = await prisma.referral.groupBy({
        by: ['status'],
        _count: true,
      });

      const hiredCount = await prisma.referral.count({
        where: { status: 'HIRED' },
      });

      const conversionRate = totalReferrals > 0
        ? ((hiredCount / totalReferrals) * 100).toFixed(2)
        : '0.00';

      // Mentorship stats
      const totalMentorships = await prisma.mentorshipRequest.count();
      const completedMentorships = await prisma.mentorshipRequest.count({
        where: { status: 'COMPLETED' },
      });

      // User stats
      const usersByRole = await prisma.user.groupBy({
        by: ['role'],
        _count: true,
      });

      // Average match score (from cached matches)
      const recentMatches = await prisma.matchCache.findMany({
        take: 100,
        orderBy: { createdAt: 'desc' },
      });

      let avgMatchScore = 0;
      if (recentMatches.length > 0) {
        const scores = recentMatches.flatMap((cache: any) =>
          (cache.results as any[]).map((r: any) => r.matchScore)
        );
        avgMatchScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      }

      // Top alumni leaderboard
      const topAlumni = await TrustService.getLeaderboard(10);

      res.json({
        referrals: {
          total: totalReferrals,
          byStatus: referralsByStatus,
          conversionRate,
        },
        mentorships: {
          total: totalMentorships,
          completed: completedMentorships,
        },
        users: usersByRole,
        avgMatchScore: Math.round(avgMatchScore),
        topAlumni: topAlumni.map((a) => ({
          id: a.user.id,
          name: `${a.user.firstName} ${a.user.lastName}`,
          avatar: a.user.avatar,
          company: a.company,
          trustScore: a.trustScore,
        })),
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Export data as CSV
 */
router.get(
  '/export/referrals',
  authenticate,
  requireRole('ADMIN'),
  async (req: AuthRequest, res, next) => {
    try {
      const referrals = await prisma.referral.findMany({
        include: {
          student: true,
          alumni: true,
          job: true,
        },
      });

      const csv = [
        'ID,Student,Alumni,Job,Company,Status,Created',
        ...referrals.map((r) =>
          [
            r.id,
            `${r.student.firstName} ${r.student.lastName}`,
            `${r.alumni.firstName} ${r.alumni.lastName}`,
            r.job.title,
            r.job.company,
            r.status,
            r.createdAt.toISOString(),
          ].join(',')
        ),
      ].join('\n');

      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', 'attachment; filename=referrals.csv');
      res.send(csv);
    } catch (error) {
      next(error);
    }
  }
);

export default router;






