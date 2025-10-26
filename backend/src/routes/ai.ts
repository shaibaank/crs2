import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import { authenticate, AuthRequest } from '../middleware/auth';
import { GeminiService } from '../services/gemini';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * Upload and parse resume with Gemini AI
 */
router.post(
  '/parse-resume',
  authenticate,
  upload.single('resume'),
  async (req: AuthRequest, res, next) => {
    try {
      if (!req.file) {
        throw new AppError(400, 'No resume file uploaded');
      }

      // Extract text from PDF
      let resumeText = '';
      if (req.file.mimetype === 'application/pdf') {
        const pdfData = await pdfParse(req.file.buffer);
        resumeText = pdfData.text;
      } else if (req.file.mimetype === 'text/plain') {
        resumeText = req.file.buffer.toString('utf-8');
      } else {
        throw new AppError(400, 'Only PDF and TXT files are supported');
      }

      // Parse with Gemini
      const parsed = await GeminiService.parseResume(resumeText);

      // Normalize skills
      parsed.skills = GeminiService.normalizeSkills(parsed.skills);

      // Check pre-qualification
      const preQual = GeminiService.checkPreQualification(parsed);

      // Generate embedding
      const profileSummary = GeminiService.createProfileSummary(parsed);
      const embedding = await GeminiService.generateEmbedding(profileSummary);

      res.json({
        parsed,
        preQualification: preQual,
        profileSummary,
        embeddingDimension: embedding.length,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Calculate AI-powered match with explainability
 */
router.post(
  '/calculate-match',
  authenticate,
  async (req: AuthRequest, res, next) => {
    try {
      const { studentProfile, alumniProfile } = req.body;

      if (!studentProfile || !alumniProfile) {
        throw new AppError(400, 'Both profiles required');
      }

      // Generate embeddings
      const studentSummary = GeminiService.createProfileSummary(studentProfile);
      const alumniSummary = GeminiService.createProfileSummary(alumniProfile);

      const [studentEmbedding, alumniEmbedding] = await Promise.all([
        GeminiService.generateEmbedding(studentSummary),
        GeminiService.generateEmbedding(alumniSummary),
      ]);

      // Calculate cosine similarity
      const similarity = GeminiService.cosineSimilarity(
        studentEmbedding,
        alumniEmbedding
      );

      // Get AI reasoning
      const match = await GeminiService.calculateMatch(
        studentProfile,
        alumniProfile
      );

      res.json({
        ...match,
        embedding_similarity: similarity,
        profileSummary: {
          student: studentSummary,
          alumni: alumniSummary,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Batch calculate matches for discovery
 */
router.post(
  '/batch-matches',
  authenticate,
  async (req: AuthRequest, res, next) => {
    try {
      const { studentProfile, alumniProfiles } = req.body;

      if (!studentProfile || !Array.isArray(alumniProfiles)) {
        throw new AppError(400, 'Invalid request');
      }

      // Calculate matches in parallel
      const matches = await Promise.all(
        alumniProfiles.map(async (alumni) => {
          const match = await GeminiService.calculateMatch(
            studentProfile,
            alumni
          );
          return {
            alumniId: alumni.id,
            ...match,
          };
        })
      );

      // Sort by score
      matches.sort((a, b) => b.match_score - a.match_score);

      res.json({ matches: matches.slice(0, 10) });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Check pre-qualification
 */
router.post(
  '/check-prequalification',
  authenticate,
  async (req: AuthRequest, res, next) => {
    try {
      const { profile } = req.body;
      const result = GeminiService.checkPreQualification(profile);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

export default router;






