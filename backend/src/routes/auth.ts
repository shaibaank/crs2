import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../services/prisma';
import { JWTService } from '../services/jwt';
import { EmailService } from '../services/email';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { otp: string; expiresAt: Date }>();

/**
 * Send OTP to email
 */
router.post('/send-otp', async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new AppError(400, 'Email is required');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    otpStore.set(email, { otp, expiresAt });

    await EmailService.sendOTP(email, otp);

    res.json({ message: 'OTP sent to email', email });
  } catch (error) {
    next(error);
  }
});

/**
 * Verify OTP and login/signup
 */
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      throw new AppError(400, 'Email and OTP are required');
    }

    const stored = otpStore.get(email);
    if (!stored || stored.otp !== otp || stored.expiresAt < new Date()) {
      throw new AppError(401, 'Invalid or expired OTP');
    }

    otpStore.delete(email);

    // Find or create user
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // For demo, create a basic user - in production, require signup flow
      throw new AppError(404, 'User not found. Please sign up first.');
    }

    // Generate auth token
    const token = JWTService.generateAuthToken(user.id, user.role);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Register new user
 */
router.post('/register', async (req, res, next) => {
  try {
    const { email, firstName, lastName, role, profileData } = req.body;

    if (!email || !firstName || !lastName || !role) {
      throw new AppError(400, 'Missing required fields');
    }

    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, 'User already exists');
    }

    // Create user with profile
    const user = await prisma.user.create({
      data: {
        email,
        firstName,
        lastName,
        role,
        ...(role === 'STUDENT' && profileData
          ? {
              studentProfile: {
                create: profileData,
              },
            }
          : {}),
        ...(role === 'ALUMNI' && profileData
          ? {
              alumniProfile: {
                create: profileData,
              },
            }
          : {}),
        ...(role === 'EMPLOYER' && profileData
          ? {
              employerProfile: {
                create: profileData,
              },
            }
          : {}),
      },
      include: {
        studentProfile: true,
        alumniProfile: true,
        employerProfile: true,
      },
    });

    const token = JWTService.generateAuthToken(user.id, user.role);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Demo login - quick access to demo accounts
 */
router.post('/demo-login', async (req, res, next) => {
  try {
    const { role } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        role: role || 'STUDENT',
        email: { contains: 'demo' },
      },
    });

    if (!user) {
      throw new AppError(404, 'Demo account not found');
    }

    const token = JWTService.generateAuthToken(user.id, user.role);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;






