import { Router } from 'express';
import prisma from '../services/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

/**
 * Get current user profile
 */
router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        studentProfile: true,
        alumniProfile: true,
        employerProfile: true,
      },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * Update user profile
 */
router.put('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { firstName, lastName, avatar, phone, profileData } = req.body;

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(avatar && { avatar }),
        ...(phone && { phone }),
        lastActiveAt: new Date(),
      },
    });

    // Update role-specific profile
    if (profileData && user.role === 'STUDENT') {
      await prisma.studentProfile.update({
        where: { userId: user.id },
        data: profileData,
      });
    } else if (profileData && user.role === 'ALUMNI') {
      await prisma.alumniProfile.update({
        where: { userId: user.id },
        data: profileData,
      });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * Get user by ID (public info)
 */
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        studentProfile: true,
        alumniProfile: true,
      },
      
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Return public info only
    res.json({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      role: user.role,
      profile: user.studentProfile || user.alumniProfile,
    });
  } catch (error) {
    next(error);
  }
});

export default router;






