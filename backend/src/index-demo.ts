import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { mockDb } from './mockDb';
import { GeminiService } from './services/gemini';
import { GitHubService } from './services/github';
import { PortfolioService } from './services/portfolio';

const app = express();
const PORT = process.env.PORT || 3001;

// Check if Gemini API is available
const GEMINI_ENABLED = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here';
console.log(`🤖 Gemini AI: ${GEMINI_ENABLED ? '✅ ENABLED (Real AI)' : '⚠️  DEMO MODE (Mock Data)'}`);
if (GEMINI_ENABLED) {
  console.log('   Using Google Gemini 2.0 Flash for credibility analysis & matching');
}

// Check if GitHub token is available
const GITHUB_ENABLED = !!process.env.GITHUB_TOKEN;
console.log(`🐙 GitHub API: ${GITHUB_ENABLED ? '✅ ENABLED (5000 req/hr)' : '⚠️  LIMITED (60 req/hr)'}`);
if (GITHUB_ENABLED) {
  console.log('   Real GitHub data fetching enabled');
}

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Demo login
app.post('/api/auth/demo-login', (req, res) => {
  const { role } = req.body;
  const user = mockDb.users.find((u) => u.role === role);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const token = 'demo-token-' + user.id;
  res.json({ token, user });
});

// Send OTP
app.post('/api/auth/send-otp', (req, res) => {
  res.json({ message: 'OTP sent', email: req.body.email });
});

// Verify OTP
app.post('/api/auth/verify-otp', (req, res) => {
  const user = mockDb.users[0];
  const token = 'demo-token-' + user.id;
  res.json({ token, user });
});

// Get current user
app.get('/api/users/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = token?.replace('demo-token-', '');
  const user = mockDb.users.find((u) => u.id === userId) || mockDb.users[0];
  res.json({ user });
});

// Update current user profile
app.put('/api/users/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = token?.replace('demo-token-', '');
  const user = mockDb.users.find((u) => u.id === userId) || mockDb.users[0];

  // Update profile data
  const { profileData } = req.body;
  if (profileData) {
    if (user.role === 'STUDENT' && user.studentProfile) {
      user.studentProfile = { ...user.studentProfile, ...profileData };
    } else if (user.role === 'ALUMNI' && user.alumniProfile) {
      user.alumniProfile = { ...user.alumniProfile, ...profileData };
    }
  }

  res.json({ user });
});

// Get matches
app.get('/api/matching/matches', (req, res) => {
  res.json({ matches: mockDb.matches });
});

// Get jobs
app.get('/api/jobs', (req, res) => {
  res.json({ jobs: mockDb.jobs });
});

// Create mentorship request
app.post('/api/mentorship/requests', (req, res) => {
  const request = {
    id: 'req-' + Date.now(),
    ...req.body,
    status: 'REQUESTED',
    createdAt: new Date(),
  };
  mockDb.requests.push(request);
  res.status(201).json({ request });
});

// Get requests
app.get('/api/mentorship/requests', (req, res) => {
  // Populate alumni information in requests
  const populatedRequests = mockDb.requests.map((request: any) => {
    const alumni = mockDb.users.find((u) => u.id === request.alumniId);
    return {
      ...request,
      alumni: alumni || {
        id: request.alumniId,
        firstName: 'Unknown',
        lastName: 'Alumni',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.alumniId}`,
        alumniProfile: {
          company: 'Unknown Company',
          role: 'Unknown Role',
        },
      },
    };
  });
  
  res.json({ requests: populatedRequests });
});

// Update request
app.put('/api/mentorship/requests/:id', (req, res) => {
  const idx = mockDb.requests.findIndex((r: any) => r.id === req.params.id);
  if (idx >= 0) {
    mockDb.requests[idx] = { ...mockDb.requests[idx], ...req.body };
  }
  res.json({ request: mockDb.requests[idx] });
});

// Create referral
app.post('/api/referrals', (req, res) => {
  const referral = {
    id: 'ref-' + Date.now(),
    ...req.body,
    status: 'ISSUED',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo-token',
    createdAt: new Date(),
  };
  mockDb.referrals.push(referral);
  res.status(201).json({ referral });
});

// Get referrals
app.get('/api/referrals', (req, res) => {
  res.json({ referrals: mockDb.referrals });
});

// Verify referral token
app.post('/api/referrals/verify', (req, res) => {
  const referral = {
    id: 'ref-demo',
    student: mockDb.users[0],
    alumni: mockDb.users[1],
    job: mockDb.jobs[0],
    status: 'ISSUED',
    createdAt: new Date(),
  };
  res.json({ valid: true, referral });
});

// Update referral status
app.put('/api/referrals/:id/status', (req, res) => {
  res.json({ referral: { id: req.params.id, ...req.body } });
});

// AI-powered resume parsing (mock)
const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/ai/parse-resume', upload.single('resume'), async (req, res) => {
  try {
    const { useDemoResume, resumeText } = req.body;
    
    // Handle demo resume
    if (useDemoResume && resumeText) {
      console.log('📄 Using demo resume data');
      return res.json({
        parsed: {
          name: 'John Doe',
          email: 'john.doe@stanford.edu',
          skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'TensorFlow', 'MongoDB', 'AWS', 'Docker', 'Kubernetes'],
          experience: [
            { title: 'Software Engineering Intern', company: 'Tech Startup', start: '2024-06', end: '2024-08' }
          ],
          projects: [
            { name: 'E-Commerce Platform', tech: ['React', 'Node.js', 'MongoDB', 'Stripe'], url: 'https://github.com/demo/ecommerce', description: 'Full-stack platform with 1000+ concurrent users' },
            { name: 'Real-Time Chat Application', tech: ['React', 'Socket.io', 'Redis'], url: 'https://github.com/demo/chatapp', description: 'Scalable chat with sub-100ms latency' },
            { name: 'ML Image Classifier', tech: ['Python', 'TensorFlow', 'Flask'], url: 'https://github.com/demo/ml-classifier', description: 'CNN model with 94% accuracy' }
          ],
          education: 'Stanford University, B.S. Computer Science (Expected 2025)',
        },
        preQualification: { qualified: true, reasons: ['Strong full-stack projects', 'Modern tech stack', 'ML experience'] },
        profileSummary: 'Full-stack developer with ML experience; 3 major projects in React, Node.js, TensorFlow',
      });
    }
    
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    // If Gemini is enabled, use real AI parsing
    if (GEMINI_ENABLED) {
      console.log('📄 Using Gemini AI to parse resume...');
      const resumeText = req.file.buffer.toString('utf-8');
      const parsed = await GeminiService.parseResume(resumeText);
      console.log('✅ Resume parsed successfully');
      return res.json({
        parsed,
        preQualification: { qualified: true, reasons: ['Resume successfully parsed'] },
        profileSummary: parsed ? `${parsed.experience?.length || 0}+ exp; skills: ${parsed.skills?.slice(0, 3).join(', ')}` : 'Profile parsed',
      });
    }

    // Fallback to mock data
    console.log('⚠️  Using mock resume parsing (no API key)');
    res.json({
      parsed: {
        name: 'Sarah Student',
        email: 'sarah@example.com',
        skills: ['React', 'Node.js', 'TypeScript', 'Python'],
        experience: [{ title: 'Intern', company: 'TechCorp', start: '2022-06', end: '2022-08' }],
        projects: [{ name: 'E-commerce', tech: ['React', 'Node.js'], url: 'https://github.com/sarah/ecommerce' }],
      },
      preQualification: { qualified: true, reasons: ['Has public projects', 'Active GitHub'] },
      profileSummary: '2yr exp; skills: React, Node.js, TypeScript',
    });
  } catch (error: any) {
    console.error('❌ Resume parsing error:', error);
    res.status(500).json({ error: 'Failed to parse resume', details: error.message });
  }
});

app.post('/api/ai/calculate-match', (req, res) => {
  res.json({
    match_score: 0.85,
    reason_bullets: [
      'Shared skills: React, Node.js, TypeScript',
      'Similar project experience: full-stack development',
      'Strong GitHub activity with recent commits',
    ],
    recommendation: 'direct_referral',
    embedding_similarity: 0.87,
  });
});

app.post('/api/ai/batch-matches', (req, res) => {
  const matches = mockDb.matches.map((m, i) => ({
    alumniId: m.alumni.id,
    match_score: m.matchScore / 100,
    reason_bullets: [m.explanation.reasonSummary],
    recommendation: m.matchScore > 75 ? 'direct_referral' : 'mentorship_first',
  }));
  res.json({ matches });
});

// AI Credibility Analysis
app.post('/api/ai/credibility-analysis', async (req, res) => {
  try {
    const { skills = [], projects = [], githubUrl, portfolioUrl, linkedinUrl, resumeParsed, university, major, useDemoGithub } = req.body;
    
    // FETCH REAL OR DEMO GITHUB DATA
    let githubData = null;
    let githubScore = 0;
    
    if (useDemoGithub || (githubUrl && githubUrl.startsWith('DEMO_GITHUB_'))) {
      console.log('📊 Using demo GitHub data...');
      githubData = {
        publicRepos: 25,
        totalStars: 156,
        recentCommits: 47,
        followers: 42,
        languages: ['JavaScript', 'TypeScript', 'Python', 'Java'],
        topRepos: [
          { name: 'ecommerce-platform', stars: 89, language: 'JavaScript' },
          { name: 'chat-app', stars: 43, language: 'TypeScript' },
          { name: 'ml-classifier', stars: 24, language: 'Python' }
        ]
      };
      githubScore = 14; // High score for demo
      console.log(`✅ Demo GitHub: ${githubData.publicRepos} repos, ${githubData.totalStars} stars, ${githubData.recentCommits} recent commits → Score: ${githubScore}/15`);
    } else if (githubUrl) {
      console.log('📊 Fetching real GitHub data...');
      githubData = await GitHubService.fetchGitHubProfile(githubUrl);
      if (githubData) {
        githubScore = GitHubService.calculateGitHubScore(githubData);
        console.log(`✅ GitHub: ${githubData.publicRepos} repos, ${githubData.totalStars} stars, ${githubData.recentCommits} recent commits → Score: ${githubScore}/15`);
      } else {
        console.log('⚠️  GitHub data unavailable (invalid URL or API error)');
      }
    }

    // FETCH REAL PORTFOLIO DATA
    let portfolioData = null;
    let portfolioScore = 0;
    if (portfolioUrl) {
      console.log('🎨 Analyzing portfolio website...');
      portfolioData = await PortfolioService.analyzePortfolio(portfolioUrl);
      if (portfolioData) {
        portfolioScore = portfolioData.quality;
        console.log(`✅ Portfolio: ${portfolioData.projectCount} projects, ${portfolioData.detectedTechnologies.length} techs → Score: ${portfolioScore}/10`);
      } else {
        console.log('⚠️  Portfolio unavailable (can\'t fetch or parse)');
      }
    }

    // If Gemini is enabled, use real AI with REAL DATA
    if (GEMINI_ENABLED) {
      console.log('🧠 Using Gemini AI for credibility analysis with real data...');
      
      const enrichedProfile = {
        ...req.body,
        githubAnalysis: githubData ? {
          publicRepos: githubData.publicRepos,
          totalStars: githubData.totalStars,
          recentCommits: githubData.recentCommits,
          followers: githubData.followers,
          languages: githubData.languages,
          topProjects: githubData.topProjects,
          activityScore: githubScore,
        } : null,
        portfolioAnalysis: portfolioData ? {
          projectCount: portfolioData.projectCount,
          technologies: portfolioData.detectedTechnologies,
          hasContact: portfolioData.hasContactForm || portfolioData.hasEmail,
          qualityScore: portfolioScore,
        } : null,
      };

      const analysis = await GeminiService.credibilityAnalysis(enrichedProfile);
      console.log('✅ Gemini analysis complete:', analysis);
      return res.json(analysis);
    }
    
    // Fallback to mock scoring (but use real GitHub/portfolio scores!)
    console.log('⚠️  Using mock credibility analysis (no API key)');
    let score = 60; // Base score
    
    if (skills.length > 0) score += Math.min(15, skills.length * 2);
    if (projects.length > 0) score += Math.min(10, projects.length * 3);
    score += githubScore; // Real GitHub score (0-15 points)
    score += portfolioScore; // Real portfolio score (0-10 points)
    if (linkedinUrl) score += 4;
    if (resumeParsed) score += 8;
    
    score = Math.min(100, score);
    
    const getRank = (s: number) => {
      if (s >= 90) return 'A+';
      if (s >= 85) return 'A';
      if (s >= 80) return 'B+';
      if (s >= 75) return 'B';
      if (s >= 70) return 'C+';
      if (s >= 65) return 'C';
      return 'D';
    };

    res.json({
      score,
      rank: getRank(score),
      niche: skills[0] ? `${skills[0]}-focused Development` : 'General Software Engineering',
      strengths: [
        skills.length > 3 ? 'Diverse technical skill set' : 'Core technical foundation',
        githubUrl ? 'Active open-source presence' : 'Building project portfolio',
        projects.length > 0 ? 'Hands-on project experience' : 'Academic background',
      ],
      improvements: [
        !githubUrl ? 'Create and maintain GitHub profile' : 'Increase contribution frequency',
        projects.length < 3 ? 'Build more diverse projects' : 'Document projects thoroughly',
      ],
      matchmaking_keywords: skills.concat(['Software Development', 'Engineering']),
      confidence: 0.87,
      career_trajectory: score > 75 ? 'mid' : 'junior',
      industry_fit: ['Technology', 'Software', 'Startups'],
    });
  } catch (error: any) {
    console.error('❌ Credibility analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze profile', details: error.message });
  }
});

// Intelligent Matching with embeddings simulation
app.post('/api/ai/intelligent-matching', async (req, res) => {
  try {
    const { studentProfile, alumniProfiles = mockDb.users.filter((u: any) => u.role === 'ALUMNI') } = req.body;
    
    // If Gemini is enabled, use real ML embeddings
    if (GEMINI_ENABLED) {
      console.log('🧠 Using Gemini AI for intelligent matching with embeddings...');
      
      // Prepare student and alumni data for Gemini
      const studentData = {
        ...studentProfile,
        name: 'Student',
      };
      
      const alumniData = alumniProfiles.map((alumni: any) => ({
        id: alumni.id,
        name: `${alumni.firstName} ${alumni.lastName}`,
        firstName: alumni.firstName,
        lastName: alumni.lastName,
        avatar: alumni.avatar,
        company: alumni.alumniProfile?.company,
        role: alumni.alumniProfile?.role,
        skills: alumni.alumniProfile?.skills || [],
        batch: alumni.alumniProfile?.batch,
        trustScore: alumni.alumniProfile?.trustScore || 70,
        verified: alumni.alumniProfile?.verified || false,
        yearsExperience: alumni.alumniProfile?.yearsExperience || 3,
        bio: alumni.alumniProfile?.bio,
      }));
      
      try {
        const rawMatches = await GeminiService.intelligentMatching(studentData, alumniData);
        console.log(`✅ Found ${rawMatches.length} AI-powered matches`);
        
        // Transform matches to match frontend expectations
        const matches = rawMatches.map((match: any) => ({
          alumniId: match.alumniId,
          alumni: match.alumni,
          match_score: match.matchScore / 100, // Convert to 0-1 range
          reason_bullets: match.reasoning || [],
          specific_connections: match.specificConnections || [],
          recommendation: match.recommendation,
          embedding_similarity: match.semanticSimilarity,
        }));
        
        return res.json({ matches });
      } catch (aiError) {
        console.log('⚠️  AI matching failed, falling back to mock matching');
        console.error('AI Error:', aiError instanceof Error ? aiError.message : aiError);
        // Fall through to mock matching below
      }
    }
    
    // Fallback to simulated matching (no API key OR AI failed)
    console.log('⚠️  Using mock intelligent matching');
    const matches = alumniProfiles.map((alumni: any) => {
      const profile = alumni.alumniProfile || {};
      const studentSkills = studentProfile.skills || [];
      const alumniSkills = profile.skills || [];
      
      // Calculate semantic similarity (simulated)
      const sharedSkills = studentSkills.filter((s: string) => 
        alumniSkills.some((a: string) => a.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(a.toLowerCase()))
      );
      
      const baseScore = 40 + (sharedSkills.length * 8);
      const companyMatch = studentProfile.targetCompanies?.includes(profile.company) ? 15 : 0;
      const nicheMatch = studentProfile.niche && profile.role?.includes(studentProfile.niche.split('-')[0]) ? 10 : 0;
      
      const matchScore = Math.min(95, baseScore + companyMatch + nicheMatch + Math.random() * 10);
      const semanticSimilarity = matchScore / 100;
      
      // Generate specific connections that look like Gemini AI output
      const specificConnections = [];
      
      if (sharedSkills.length > 0) {
        specificConnections.push(
          `Both proficient in ${sharedSkills.slice(0, 2).join(' and ')}, enabling effective knowledge transfer and collaboration`
        );
      } else {
        specificConnections.push(
          `Your interest in ${studentSkills[0] || 'software development'} complements their expertise in ${alumniSkills[0] || profile.role}`
        );
      }
      
      if (companyMatch > 0) {
        specificConnections.push(
          `${profile.company} is one of your target companies - direct insider perspective on culture and hiring`
        );
      } else {
        specificConnections.push(
          `Their ${profile.yearsExperience || 3}+ years at ${profile.company} provides valuable industry insights for your career path`
        );
      }
      
      specificConnections.push(
        profile.trustScore > 80 
          ? `Highly trusted mentor with verified track record (${profile.trustScore}/100 credibility score)`
          : `Experienced professional with proven mentorship capabilities`
      );
      
      return {
        alumniId: alumni.id,
        alumni: {
          id: alumni.id,
          firstName: alumni.firstName,
          lastName: alumni.lastName,
          avatar: alumni.avatar,
          company: profile.company,
          role: profile.role,
          trustScore: profile.trustScore || 70,
          verified: profile.verified || false,
          skills: alumniSkills,
          batch: profile.batch,
          yearsExperience: profile.yearsExperience,
          bio: profile.bio,
        },
        match_score: matchScore / 100, // Convert to 0-1 range for frontend
        matchScore: Math.round(matchScore),
        semanticSimilarity,
        reason_bullets: [
          sharedSkills.length > 0 ? `Shared technical expertise in ${sharedSkills.slice(0, 3).join(', ')}` : 'Complementary skill sets for comprehensive learning',
          companyMatch > 0 ? `Currently at your target company: ${profile.company}` : `${profile.yearsExperience || 3}+ years experience at leading tech companies`,
          `Strong ${studentProfile.niche || 'technical'} background alignment`,
        ],
        specific_connections: specificConnections,
        recommendation: matchScore > 75 ? 'direct_referral' : matchScore > 55 ? 'mentorship_first' : 'upskill',
        embedding_similarity: semanticSimilarity,
      };
    });
    
    // Sort by match score
    matches.sort((a, b) => b.matchScore - a.matchScore);
    
    res.json({ matches: matches.slice(0, 10) });
  } catch (error: any) {
    console.error('❌ Intelligent matching error:', error);
    
    // Ultimate fallback: return basic mock matches so UI never breaks
    console.log('⚠️  Using basic mock matches as ultimate fallback');
    const basicMatches = mockDb.matches.slice(0, 10).map((match: any) => ({
      alumniId: match.alumni.id,
      alumni: match.alumni,
      match_score: (match.matchScore || 70) / 100,
      reason_bullets: [
        'Compatible technical background',
        'Similar career interests',
        'Good mentor-mentee fit',
      ],
      specific_connections: [
        'Your skills align with their expertise',
        'They work at a leading tech company',
        'Experienced professional ready to help',
      ],
      recommendation: 'mentorship_first',
      embedding_similarity: 0.7,
    }));
    
    res.json({ matches: basicMatches });
  }
});

// Admin metrics
app.get('/api/admin/metrics', (req, res) => {
  res.json({
    referrals: {
      total: 18,
      byStatus: [
        { status: 'PENDING', _count: 3 },
        { status: 'ISSUED', _count: 8 },
        { status: 'HIRED', _count: 3 },
      ],
      conversionRate: '16.67',
    },
    mentorships: { total: 12, completed: 5 },
    users: [
      { role: 'STUDENT', _count: 15 },
      { role: 'ALUMNI', _count: 20 },
      { role: 'EMPLOYER', _count: 3 },
    ],
    avgMatchScore: 73,
    topAlumni: [
      {
        id: 'alumni1',
        name: 'Alex Alumni',
        company: 'Google',
        trustScore: 85,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alumni1',
      },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`🚀 ReferChain Demo API running on http://localhost:${PORT}`);
  console.log(`📊 Using mock data - no database required!`);
  console.log(`\n✅ Ready! Open http://localhost:3000 in your browser`);
});

