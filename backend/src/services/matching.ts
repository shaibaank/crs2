import prisma from './prisma';
import { addMinutes } from 'date-fns';

interface MatchResult {
  alumni: any;
  matchScore: number;
  explanation: {
    skillOverlap: string[];
    companyMatch: boolean;
    roleMatch: boolean;
    batchProximity: number;
    trustScore: number;
    reasonSummary: string;
  };
}

export class AIMatchingService {
  /**
   * Generate top matches for a student with explainability
   */
  static async getMatches(studentId: string): Promise<MatchResult[]> {
    // Check cache first
    const cached = await prisma.matchCache.findFirst({
      where: {
        studentId,
        expiresAt: { gt: new Date() },
      },
    });

    if (cached) {
      return cached.results as MatchResult[];
    }

    // Get student profile
    const student = await prisma.user.findUnique({
      where: { id: studentId },
      include: { studentProfile: true },
    });

    if (!student?.studentProfile) {
      return [];
    }

    // Get all available alumni
    const alumni = await prisma.user.findMany({
      where: {
        role: 'ALUMNI',
        alumniProfile: {
          available: true,
        },
      },
      include: {
        alumniProfile: true,
      },
    });

    // Calculate match scores
    const matches: MatchResult[] = alumni
      .map((alum) => {
        const profile = alum.alumniProfile!;
        const studentProfile = student.studentProfile!;

        // Skill overlap
        const skillOverlap = this.calculateSkillOverlap(
          studentProfile.skills,
          profile.skills
        );

        // Company match
        const companyMatch = studentProfile.targetCompanies.includes(
          profile.company
        );

        // Role match
        const roleMatch = studentProfile.targetRoles.some((role) =>
          profile.role.toLowerCase().includes(role.toLowerCase())
        );

        // Batch proximity
        const batchProximity = this.calculateBatchProximity(
          studentProfile.batch,
          profile.batch
        );

        // Calculate total score (0-100)
        let score = 0;
        score += skillOverlap.length * 10; // 10 points per skill
        score += companyMatch ? 25 : 0;
        score += roleMatch ? 20 : 0;
        score += batchProximity * 5;
        score += (profile.trustScore / 100) * 10; // Trust contributes up to 10 points
        score = Math.min(100, score);

        // Generate explanation
        const reasonParts = [];
        if (skillOverlap.length > 0) {
          reasonParts.push(`Shared skills: ${skillOverlap.slice(0, 3).join(', ')}`);
        }
        if (companyMatch) {
          reasonParts.push(`Works at ${profile.company}`);
        }
        if (roleMatch) {
          reasonParts.push(`Similar role`);
        }
        if (batchProximity > 0) {
          reasonParts.push(`Batch proximity: ${batchProximity} years`);
        }
        reasonParts.push(`Trust: ${profile.trustScore}`);

        return {
          alumni: {
            id: alum.id,
            firstName: alum.firstName,
            lastName: alum.lastName,
            avatar: alum.avatar,
            profile: {
              company: profile.company,
              role: profile.role,
              batch: profile.batch,
              skills: profile.skills,
              trustScore: profile.trustScore,
              verified: profile.verified,
              bio: profile.bio,
            },
          },
          matchScore: Math.round(score),
          explanation: {
            skillOverlap,
            companyMatch,
            roleMatch,
            batchProximity,
            trustScore: profile.trustScore,
            reasonSummary: reasonParts.join('. '),
          },
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);

    // Cache results for 15 minutes
    await prisma.matchCache.create({
      data: {
        studentId,
        results: matches as any,
        expiresAt: addMinutes(new Date(), 15),
      },
    });

    return matches;
  }

  private static calculateSkillOverlap(
    studentSkills: string[],
    alumniSkills: string[]
  ): string[] {
    const studentSet = new Set(studentSkills.map((s) => s.toLowerCase()));
    return alumniSkills.filter((skill) =>
      studentSet.has(skill.toLowerCase())
    );
  }

  private static calculateBatchProximity(
    studentBatch: string,
    alumniBatch: string
  ): number {
    const studentYear = parseInt(studentBatch);
    const alumniYear = parseInt(alumniBatch);
    if (isNaN(studentYear) || isNaN(alumniYear)) return 0;
    return Math.max(0, 5 - Math.abs(studentYear - alumniYear));
  }
}






