import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'hackathon_jwt_secret';

// For demo purposes, using a simple secret-based signing
// In production, use RSA key pairs
const REFERRAL_SECRET = process.env.JWT_PRIVATE_KEY || 'referral_signing_secret';

export interface ReferralTokenPayload {
  referralId: string;
  studentId: string;
  alumniId: string;
  jobId: string;
  timestamp: number;
}

export class JWTService {
  /**
   * Generate authentication token
   */
  static generateAuthToken(userId: string, role: string): string {
    return jwt.sign({ userId, role }, JWT_SECRET, {
      expiresIn: '7d',
    });
  }

  /**
   * Generate referral token (cryptographically signed)
   */
  static generateReferralToken(payload: ReferralTokenPayload): string {
    return jwt.sign(payload, REFERRAL_SECRET, {
      algorithm: 'HS256',
      expiresIn: '90d', // Referrals valid for 90 days
    });
  }

  /**
   * Verify referral token
   */
  static verifyReferralToken(token: string): ReferralTokenPayload {
    return jwt.verify(token, REFERRAL_SECRET) as ReferralTokenPayload;
  }

  /**
   * Generate a unique token string
   */
  static generateUniqueToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}






