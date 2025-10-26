import { Router } from 'express';
import prisma from '../services/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { JWTService } from '../services/jwt';
import { EmailService } from '../services/email';
import { TrustService } from '../services/trust';
import { AppError } from '../middleware/errorHandler';

const router = Router();

/**
 * Issue a referral (alumni only)
 */
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { studentId, jobId, message, resumeUrl } = req.body;

    if (!studentId || !jobId) {
      throw new AppError(400, 'Student ID and Job ID are required');
    }

    // Verify user is alumni
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (user?.role !== 'ALUMNI') {
      throw new AppError(403, 'Only alumni can issue referrals');
    }

    // Create referral
    const referral = await prisma.referral.create({
      data: {
        studentId,
        alumniId: req.userId!,
        jobId,
        message,
        resumeUrl,
        status: 'ISSUED',
        token: JWTService.generateUniqueToken(),
      },
      include: {
        student: true,
        alumni: true,
        job: true,
      },
    });

    // Generate signed JWT
    const signedToken = JWTService.generateReferralToken({
      referralId: referral.id,
      studentId,
      alumniId: req.userId!,
      jobId,
      timestamp: Date.now(),
    });

    // Update referral with signed token
    await prisma.referral.update({
      where: { id: referral.id },
      data: { token: signedToken },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: req.userId!,
        referralId: referral.id,
        action: 'REFERRAL_ISSUED',
        metadata: { jobId, studentId },
      },
    });

    res.status(201).json({
      referral: {
        ...referral,
        token: signedToken,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get referrals (for student or alumni)
 */
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status } = req.query;

    const user = await prisma.user.findUnique({ where: { id: req.userId } });

    const where: any = {};
    if (status) {
      where.status = status;
    }

    if (user?.role === 'STUDENT') {
      where.studentId = req.userId;
    } else if (user?.role === 'ALUMNI') {
      where.alumniId = req.userId;
    }

    const referrals = await prisma.referral.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            studentProfile: true,
          },
        },
        alumni: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            alumniProfile: true,
          },
        },
        job: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ referrals });
  } catch (error) {
    next(error);
  }
});

/**
 * Verify referral token (public endpoint)
 */
router.post('/verify', async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      throw new AppError(400, 'Token is required');
    }

    // Verify JWT signature
    let payload;
    try {
      payload = JWTService.verifyReferralToken(token);
    } catch (error) {
      throw new AppError(401, 'Invalid or expired token');
    }

    // Get referral from database
    const referral = await prisma.referral.findFirst({
      where: { id: payload.referralId },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            studentProfile: true,
          },
        },
        alumni: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            alumniProfile: true,
          },
        },
        job: true,
      },
    });

    if (!referral) {
      throw new AppError(404, 'Referral not found');
    }

    if (referral.tokenUsed) {
      throw new AppError(400, 'Token has already been used');
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        referralId: referral.id,
        action: 'TOKEN_VERIFIED',
        metadata: { verifiedAt: new Date() },
      },
    });

    res.json({
      valid: true,
      referral: {
        id: referral.id,
        student: referral.student,
        alumni: referral.alumni,
        job: referral.job,
        status: referral.status,
        createdAt: referral.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Update referral lifecycle (employer)
 */
router.put('/:id/status', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status, interviewDate, offerDate, hireDate } = req.body;

    const referral = await prisma.referral.update({
      where: { id: req.params.id },
      data: {
        status,
        ...(interviewDate && { interviewDate: new Date(interviewDate) }),
        ...(offerDate && { offerDate: new Date(offerDate) }),
        ...(hireDate && { hireDate: new Date(hireDate) }),
        ...(status === 'INTERVIEW_SCHEDULED' && { tokenUsed: true }),
      },
    });

    // Create trust event if hired
    if (status === 'HIRED') {
      await TrustService.createTrustEvent(
        referral.alumniId,
        'REFERRAL_HIRED',
        'Referral resulted in hire',
        { referralId: referral.id }
      );
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: req.userId,
        referralId: referral.id,
        action: 'STATUS_UPDATED',
        metadata: { newStatus: status },
      },
    });

    res.json({ referral });
  } catch (error) {
    next(error);
  }
});

export default router;






