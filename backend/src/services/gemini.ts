// Google Gemini AI Integration for ReferChain
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.GEMINI_API_KEY || 'DEMO_MODE';
const genAI = API_KEY !== 'DEMO_MODE' ? new GoogleGenerativeAI(API_KEY) : null;

// Resume parsing schema
const RESUME_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string', nullable: true },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          degree: { type: 'string' },
          institution: { type: 'string' },
          start_year: { type: 'string', nullable: true },
          end_year: { type: 'string', nullable: true },
        },
      },
    },
    experience: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          company: { type: 'string' },
          start: { type: 'string', nullable: true },
          end: { type: 'string', nullable: true },
          bullets: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          tech: { type: 'array', items: { type: 'string' } },
          url: { type: 'string', nullable: true },
        },
      },
    },
    skills: { type: 'array', items: { type: 'string' } },
    github_urls: { type: 'array', items: { type: 'string' } },
    raw_confidence: { type: 'number', minimum: 0, maximum: 1 },
  },
  required: ['name', 'skills'],
};

// Match reasoning schema
const MATCH_SCHEMA = {
  type: 'object',
  properties: {
    match_score: { type: 'number', minimum: 0, maximum: 1 },
    reason_bullets: {
      type: 'array',
      items: { type: 'string' },
      minItems: 2,
      maxItems: 3,
    },
    recommendation: {
      type: 'string',
      enum: ['direct_referral', 'mentorship_first', 'upskill'],
    },
  },
  required: ['match_score', 'reason_bullets', 'recommendation'],
};

export class GeminiService {
  /**
   * Parse resume text into structured JSON using Gemini
   */
  static async parseResume(resumeText: string): Promise<any> {
    if (!genAI) {
      // Demo mode - return mock data
      return {
        name: 'Sarah Student',
        email: 'sarah@example.com',
        phone: '+1-555-0123',
        education: [
          {
            degree: 'BS Computer Science',
            institution: 'Tech University',
            start_year: '2019',
            end_year: '2023',
          },
        ],
        experience: [
          {
            title: 'Software Engineering Intern',
            company: 'TechCorp',
            start: '2022-06',
            end: '2022-08',
            bullets: [
              'Built React dashboard',
              'Improved API performance by 30%',
            ],
          },
        ],
        projects: [
          {
            name: 'E-commerce Platform',
            description: 'Full-stack web app with React and Node.js',
            tech: ['React', 'Node.js', 'PostgreSQL'],
            url: 'https://github.com/sarah/ecommerce',
          },
        ],
        skills: ['React', 'Node.js', 'TypeScript', 'Python', 'SQL'],
        github_urls: ['https://github.com/sarah'],
        raw_confidence: 0.92,
      };
    }

    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: RESUME_SCHEMA,
          temperature: 0,
        },
      });

      const prompt = `Given this resume text, extract the following fields exactly in the JSON schema provided. If a field is missing, return null. Only output valid JSON that strictly follows the schema. Be precise with skills extraction - include both technical and soft skills mentioned.\n\nResume:\n${resumeText}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text());
    } catch (error) {
      console.error('Gemini resume parsing error:', error);
      throw new Error('Failed to parse resume');
    }
  }

  /**
   * Generate embeddings for profile text
   */
  static async generateEmbedding(text: string): Promise<number[]> {
    if (!genAI) {
      // Demo mode - return mock embedding
      return Array(768).fill(0).map(() => Math.random());
    }

    try {
      const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.error('Gemini embedding error:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  /**
   * Generate profile summary for embedding
   */
  static createProfileSummary(profile: any): string {
    const { experience = [], skills = [], projects = [] } = profile;
    
    const yearsExp = experience.length > 0 ? experience.length : 0;
    const topSkills = skills.slice(0, 5).join(', ');
    const topProject = projects[0]?.name || 'N/A';
    const githubUrl = profile.github_urls?.[0] || 'none';

    return `ProfileSummary: ${yearsExp}yr exp; top skills: ${topSkills}; top project: ${topProject}; github: ${githubUrl}`;
  }

  /**
   * Calculate match score with explainability
   */
  static async calculateMatch(
    studentProfile: any,
    alumniProfile: any
  ): Promise<any> {
    if (!genAI) {
      // Demo mode - return mock match
      const skillOverlap = studentProfile.skills.filter((s: string) =>
        alumniProfile.skills.includes(s)
      );
      const score = Math.min(1, (skillOverlap.length * 0.15) + 0.4);

      return {
        match_score: score,
        reason_bullets: [
          `Shared skills: ${skillOverlap.slice(0, 3).join(', ')}`,
          `Target company: ${alumniProfile.company}`,
          `Similar background: ${alumniProfile.university}`,
        ],
        recommendation: score > 0.75 ? 'direct_referral' : score > 0.5 ? 'mentorship_first' : 'upskill',
      };
    }

    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: MATCH_SCHEMA,
          temperature: 0.2,
        },
      });

      const prompt = `You are a professional career advisor. Analyze the match between this student and alumni.

Student Profile:
${JSON.stringify(studentProfile, null, 2)}

Alumni Profile:
${JSON.stringify(alumniProfile, null, 2)}

Output a JSON with:
- match_score: 0-1 (be conservative; consider skill overlap, experience level, project quality)
- reason_bullets: 2-3 concise, evidence-based reasons (e.g., "Shared skills: React, Python" or "Project: E-commerce shows full-stack ability")
- recommendation: "direct_referral" (score > 0.75), "mentorship_first" (0.5-0.75), or "upskill" (< 0.5)

Be strict: direct_referral only if strong skill match + evidence of real projects. Include specific evidence pointers.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text());
    } catch (error) {
      console.error('Gemini match calculation error:', error);
      throw new Error('Failed to calculate match');
    }
  }

  /**
   * Calculate cosine similarity between embeddings
   */
  static cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    return dotProduct / (magA * magB);
  }

  /**
   * Check pre-qualification for referral requests
   */
  static checkPreQualification(profile: any): {
    qualified: boolean;
    reasons: string[];
  } {
    const reasons: string[] = [];
    let qualified = false;

    // At least one public project
    if (profile.projects?.length > 0 && profile.projects[0].url) {
      qualified = true;
      reasons.push('Has public project links');
    }

    // GitHub presence
    if (profile.github_urls?.length > 0) {
      qualified = true;
      reasons.push('Active GitHub profile');
    }

    // Verified experience (1+ year)
    if (profile.experience?.length > 0) {
      const hasYearPlus = profile.experience.some((exp: any) => {
        if (!exp.start || !exp.end) return false;
        const start = new Date(exp.start);
        const end = exp.end === 'Present' ? new Date() : new Date(exp.end);
        const months = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30);
        return months >= 12;
      });
      if (hasYearPlus) {
        qualified = true;
        reasons.push('1+ year verified experience');
      }
    }

    // Skill count threshold
    if (profile.skills?.length >= 5) {
      reasons.push(`${profile.skills.length} skills listed`);
    }

    if (!qualified) {
      reasons.push('Add public projects or GitHub profile to qualify');
    }

    return { qualified, reasons };
  }

  /**
   * Comprehensive Credibility Analysis using Gemini 2.0 Flash
   */
  static async credibilityAnalysis(profileData: any): Promise<any> {
    if (!genAI) {
      // Demo mode - return mock analysis
      return {
        score: 78,
        rank: 'B+',
        niche: 'Full-Stack Development',
        strengths: [
          'Strong technical skills in React and Node.js',
          'Active GitHub profile with recent contributions',
          'Relevant project experience',
        ],
        improvements: [
          'Add more diverse projects',
          'Complete LinkedIn profile',
        ],
        matchmaking_keywords: ['React', 'Node.js', 'Full-Stack', 'Web Development'],
        confidence: 0.89,
      };
    }

    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const prompt = `You are an expert technical recruiter and career advisor. Analyze this student profile comprehensively.

Profile Data:
${JSON.stringify(profileData, null, 2)}

Provide a detailed JSON analysis with:
{
  "score": number (0-100, be strict but fair),
  "rank": string (A+, A, B+, B, C+, C, D based on score),
  "niche": string (identify their primary technical niche/specialization),
  "strengths": [array of 3-5 specific strengths with evidence],
  "improvements": [array of 2-3 actionable improvements],
  "matchmaking_keywords": [array of 10-15 keywords for semantic matching - include skills, domains, tech stack],
  "confidence": number (0-1, how confident you are in this analysis),
  "career_trajectory": string (junior/mid/senior based on evidence),
  "industry_fit": [array of 2-3 best-fit industries]
}

Scoring criteria:
- Resume quality (20 points): completeness, formatting, relevance
- Skills (20 points): breadth, depth, market demand
- Projects (20 points): complexity, real-world applicability, documentation
- GitHub (15 points): activity, code quality, contributions
- Portfolio (10 points): design, functionality, presentation
- LinkedIn (10 points): completeness, connections, recommendations
- Education (5 points): institution, major, GPA if provided

Be strict: Most students should score 60-80. Only exceptional profiles score 85+.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text());
    } catch (error) {
      console.error('Gemini credibility analysis error:', error);
      throw new Error('Failed to analyze profile');
    }
  }

  /**
   * Real ML-based matching using embeddings and semantic similarity
   */
  static async intelligentMatching(studentProfile: any, alumniProfiles: any[]): Promise<any[]> {
    if (!genAI) {
      // Demo mode - use rule-based matching
      return alumniProfiles.map((alumni) => {
        const skillOverlap = this.calculateSkillOverlap(
          studentProfile.skills || [],
          alumni.skills || []
        );
        const score = Math.min(100, skillOverlap.length * 10 + 40);
        
        return {
          alumniId: alumni.id,
          matchScore: score,
          reasoning: [
            `Shared skills: ${skillOverlap.slice(0, 3).join(', ')}`,
            `Target company: ${alumni.company}`,
            `Similar background`,
          ],
          recommendation: score > 75 ? 'direct_referral' : score > 55 ? 'mentorship_first' : 'upskill',
          semanticSimilarity: score / 100,
        };
      });
    }

    try {
      // Create comprehensive profile summaries
      const studentSummary = this.createComprehensiveProfileSummary(studentProfile);
      
      // Generate embeddings
      const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
      const studentEmbeddingResult = await model.embedContent(studentSummary);
      const studentEmbedding = studentEmbeddingResult.embedding.values;

      // Generate embeddings for all alumni
      const alumniEmbeddings = await Promise.all(
        alumniProfiles.map(async (alumni) => {
          const alumniSummary = this.createComprehensiveProfileSummary(alumni);
          const embeddingResult = await model.embedContent(alumniSummary);
          return {
            alumni,
            embedding: embeddingResult.embedding.values,
            summary: alumniSummary,
          };
        })
      );

      // Calculate semantic similarities
      const matches = alumniEmbeddings.map(({ alumni, embedding, summary }) => {
        const similarity = this.cosineSimilarity(studentEmbedding, embedding);
        return {
          alumni,
          embedding,
          similarity,
          summary,
        };
      });

      // Sort by similarity
      matches.sort((a, b) => b.similarity - a.similarity);

      // Use Gemini to generate reasoning for top matches
      const reasoningModel = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const topMatches = matches.slice(0, 10);
      
      const enrichedMatches = await Promise.all(
        topMatches.map(async ({ alumni, similarity, summary }) => {
          const reasoningPrompt = `Analyze the match between this student and alumni. Focus on SPECIFIC alignments in projects, skills, and experience.

Student Profile:
${studentSummary}

Alumni Profile:
${summary}

Semantic Similarity Score: ${(similarity * 100).toFixed(1)}%

IMPORTANT: In your analysis, identify:
1. Specific technical skills that overlap
2. If the student's projects align with the alumni's domain
3. Career trajectory and industry fit
4. Concrete reasons this alumni can help THIS specific student

Provide JSON:
{
  "reasoning": [2-3 concise bullets explaining the match],
  "recommendation": "direct_referral" | "mentorship_first" | "upskill",
  "matchScore": number (0-100),
  "specificConnections": [2-3 detailed statements about SPECIFIC alignments, e.g., "Your 'Foldconvert' text processing project aligns with their experience in data transformation at Databricks" or "Both have experience with React and TypeScript in production environments"]
}`;

          try {
            const reasoningResult = await reasoningModel.generateContent(reasoningPrompt);
            const reasoningResponse = await reasoningResult.response;
            const reasoning = JSON.parse(reasoningResponse.text());

            return {
              alumniId: alumni.id,
              alumni: alumni,
              semanticSimilarity: similarity,
              matchScore: reasoning.matchScore,
              reasoning: reasoning.reasoning,
              recommendation: reasoning.recommendation,
              specificConnections: reasoning.specificConnections || reasoning.keyConnectionPoints || [],
            };
          } catch (error) {
            // Fallback if reasoning fails
            const studentSkills = studentProfile.skills || [];
            const alumniSkills = alumni.skills || [];
            const sharedSkills = studentSkills.filter((s: string) => 
              alumniSkills.some((a: string) => a.toLowerCase().includes(s.toLowerCase()))
            );
            
            return {
              alumniId: alumni.id,
              alumni: alumni,
              semanticSimilarity: similarity,
              matchScore: Math.round(similarity * 100),
              reasoning: [
                `High semantic similarity: ${(similarity * 100).toFixed(1)}%`,
                sharedSkills.length > 0 ? `Shared technical skills: ${sharedSkills.slice(0, 3).join(', ')}` : 'Complementary skill sets',
                `${alumni.role} at ${alumni.company} matches your career interests`,
              ],
              recommendation: similarity > 0.75 ? 'direct_referral' : 'mentorship_first',
              specificConnections: [
                sharedSkills.length > 0 
                  ? `Both experienced with ${sharedSkills.slice(0, 2).join(' and ')}, making knowledge transfer seamless`
                  : 'Complementary technical backgrounds create learning opportunities',
                `${alumni.role} role at ${alumni.company} aligns with your target career path`,
                similarity > 0.7 
                  ? 'Strong profile similarity indicates high compatibility for mentorship'
                  : 'Different perspectives can provide valuable learning experiences',
              ],
            };
          }
        })
      );

      return enrichedMatches.sort((a, b) => b.matchScore - a.matchScore);
    } catch (error) {
      console.error('Intelligent matching error:', error);
      throw new Error('Failed to calculate matches');
    }
  }

  /**
   * Create comprehensive profile summary for embeddings
   */
  private static createComprehensiveProfileSummary(profile: any): string {
    const parts = [];
    
    if (profile.name) parts.push(`Name: ${profile.name}`);
    if (profile.university) parts.push(`University: ${profile.university}`);
    if (profile.major) parts.push(`Major: ${profile.major}`);
    if (profile.company) parts.push(`Company: ${profile.company}`);
    if (profile.role) parts.push(`Role: ${profile.role}`);
    
    if (profile.skills && profile.skills.length > 0) {
      parts.push(`Skills: ${profile.skills.join(', ')}`);
    }
    
    if (profile.projects && profile.projects.length > 0) {
      parts.push(`Projects: ${profile.projects.join('; ')}`);
    }
    
    if (profile.targetCompanies && profile.targetCompanies.length > 0) {
      parts.push(`Target Companies: ${profile.targetCompanies.join(', ')}`);
    }
    
    if (profile.targetRoles && profile.targetRoles.length > 0) {
      parts.push(`Target Roles: ${profile.targetRoles.join(', ')}`);
    }
    
    if (profile.bio) parts.push(`Bio: ${profile.bio}`);
    
    if (profile.niche) parts.push(`Niche: ${profile.niche}`);
    
    if (profile.experience && Array.isArray(profile.experience)) {
      const expSummary = profile.experience.map((exp: any) => 
        `${exp.title} at ${exp.company}`
      ).join('; ');
      parts.push(`Experience: ${expSummary}`);
    }

    return parts.join('. ');
  }

  /**
   * Calculate skill overlap helper
   */
  private static calculateSkillOverlap(skills1: string[], skills2: string[]): string[] {
    const normalized1 = skills1.map(s => s.toLowerCase());
    const normalized2 = new Set(skills2.map(s => s.toLowerCase()));
    return skills1.filter((_, i) => normalized2.has(normalized1[i]));
  }

  /**
   * Normalize and enrich skills
   */
  static normalizeSkills(skills: string[]): string[] {
    const skillTaxonomy: Record<string, string> = {
      'js': 'JavaScript',
      'ts': 'TypeScript',
      'py': 'Python',
      'react.js': 'React',
      'reactjs': 'React',
      'node': 'Node.js',
      'nodejs': 'Node.js',
      'postgresql': 'PostgreSQL',
      'postgres': 'PostgreSQL',
      'mongo': 'MongoDB',
      'mongodb': 'MongoDB',
      'k8s': 'Kubernetes',
    };

    return skills.map(skill => {
      const normalized = skill.toLowerCase().trim();
      return skillTaxonomy[normalized] || skill;
    });
  }
}

