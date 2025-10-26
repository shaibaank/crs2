import { Router } from 'express';
import prisma from '../services/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { EmailService } from '../services/email';
import { TrustService } from '../services/trust';
import { AppError } from '../middleware/errorHandler';

const router = Router();

/**
 * Create mentorship request
 */
router.post('/requests', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { alumniId, targetCompany, targetRole, message, proposedSlots } = req.body;

    if (!alumniId || !message) {
      throw new AppError(400, 'Alumni ID and message are required');
    }

    // Get alumni info
    const alumni = await prisma.user.findUnique({
      where: { id: alumniId },
      include: { alumniProfile: true },
    });

    if (!alumni || alumni.role !== 'ALUMNI') {
      throw new AppError(404, 'Alumni not found');
    }

    // Create request
    const request = await prisma.mentorshipRequest.create({
      data: {
        studentId: req.userId!,
        alumniId,
        targetCompany,
        targetRole,
        message,
        proposedSlots: proposedSlots || [],
      },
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
          },
        },
      },
    });

    // Send email notification
    await EmailService.sendMentorshipRequest(
      alumni.email,
      `${request.student.firstName} ${request.student.lastName}`,
      message
    );

    res.status(201).json({ request });
  } catch (error) {
    next(error);
  }
});

/**
 * Get mentorship requests (for student or alumni)
 */
router.get('/requests', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status } = req.query;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const user = await prisma.user.findUnique({ where: { id: req.userId } });

    if (user?.role === 'STUDENT') {
      where.studentId = req.userId;
    } else if (user?.role === 'ALUMNI') {
      where.alumniId = req.userId;
    }

    const requests = await prisma.mentorshipRequest.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            email: true,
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
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ requests });
  } catch (error) {
    next(error);
  }
});

/**
 * Update mentorship request (accept/decline)
 */
router.put('/requests/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status, scheduledAt, meetingUrl, feedback, rating } = req.body;

    const request = await prisma.mentorshipRequest.update({
      where: { id: req.params.id },
      data: {
        ...(status && { status }),
        ...(scheduledAt && { scheduledAt: new Date(scheduledAt) }),
        ...(meetingUrl && { meetingUrl }),
        ...(feedback && { alumniFeedback: feedback }),
        ...(rating && { alumniRating: rating }),
      },
      include: {
        student: true,
        alumni: true,
      },
    });

    // If mentorship completed with positive feedback, create trust event
    if (status === 'COMPLETED' && rating && rating >= 4) {
      await TrustService.createTrustEvent(
        request.alumniId,
        'MENTORSHIP_COMPLETED',
        'Completed mentorship with positive feedback'
      );
    }

    res.json({ request });
  } catch (error) {
    next(error);
  }
});

/**
 * Submit student feedback
 */
router.post('/requests/:id/feedback', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { feedback, rating } = req.body;

    const request = await prisma.mentorshipRequest.update({
      where: { id: req.params.id },
      data: {
        studentFeedback: feedback,
        studentRating: rating,
      },
    });

    // Create trust event if positive
    if (rating >= 4) {
      await TrustService.createTrustEvent(
        request.alumniId,
        'POSITIVE_FEEDBACK',
        'Received positive student feedback',
        { requestId: request.id, rating }
      );
    }

    res.json({ request });
  } catch (error) {
    next(error);
  }
});

export default router;






