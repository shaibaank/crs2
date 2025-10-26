import prisma from './prisma';
import { TrustEventType } from '@prisma/client';

export class TrustService {
  private static readonly SCORE_CHANGES = {
    REFERRAL_HIRED: 20,
    POSITIVE_FEEDBACK: 10,
    MENTORSHIP_COMPLETED: 5,
    INACTIVITY_DECAY: -5,
  };

  /**
   * Create a trust event and update user's trust score
   */
  static async createTrustEvent(
    userId: string,
    type: TrustEventType,
    description: string,
    metadata?: any
  ) {
    const scoreChange = this.SCORE_CHANGES[type];

    // Create trust event
    await prisma.trustEvent.create({
      data: {
        userId,
        type,
        scoreChange,
        description,
        metadata,
      },
    });

    // Update alumni trust score
    const alumni = await prisma.alumniProfile.findUnique({
      where: { userId },
    });

    if (alumni) {
      const newScore = Math.max(0, Math.min(100, alumni.trustScore + scoreChange));
      await prisma.alumniProfile.update({
        where: { userId },
        data: { trustScore: newScore },
      });
    }

    return scoreChange;
  }

  /**
   * Get trust score leaderboard
   */
  static async getLeaderboard(limit = 10) {
    return prisma.alumniProfile.findMany({
      take: limit,
      orderBy: { trustScore: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    });
  }

  /**
   * Apply inactivity decay to inactive users
   */
  static async applyInactivityDecay() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const inactiveUsers = await prisma.user.findMany({
      where: {
        role: 'ALUMNI',
        lastActiveAt: { lt: thirtyDaysAgo },
      },
    });

    for (const user of inactiveUsers) {
      await this.createTrustEvent(
        user.id,
        'INACTIVITY_DECAY',
        'Inactivity decay applied'
      );
    }

    return inactiveUsers.length;
  }
}






