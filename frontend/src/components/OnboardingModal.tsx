import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Github, Linkedin, Globe, Mail, GraduationCap, Sparkles, Brain, Zap } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import UniversityAutocomplete from './UniversityAutocomplete';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (data: any) => void;
}

export default function OnboardingModal({ isOpen, onComplete }: OnboardingModalProps) {
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    university: '',
    email: '',
    major: '',
    graduationYear: new Date().getFullYear() + 1,
    resume: null as File | null,
    resumeText: '', // For demo resume text
    portfolioUrl: '',
    githubUrl: '',
    linkedinUrl: '',
    projects: '',
    skills: '',
    targetCompanies: '',
    targetRoles: '',
    useDemoResume: false,
    useDemoGithub: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, resume: e.target.files[0] });
    }
  };

  const fillDemoData = () => {
    const demoData = {
      university: 'Stanford University',
      email: 'demo.student@stanford.edu',
      major: 'Computer Science',
      graduationYear: 2025,
      resume: null,
      resumeText: '',
      portfolioUrl: 'https://github.com/demostudent',
      githubUrl: 'https://github.com/demostudent',
      linkedinUrl: 'https://linkedin.com/in/demostudent',
      projects: 'Full-stack e-commerce platform using React, Node.js, and MongoDB. Real-time chat application with WebSocket. Machine learning image classifier using TensorFlow.',
      skills: 'JavaScript, TypeScript, React, Node.js, Python, TensorFlow, MongoDB, AWS, Docker, Git',
      targetCompanies: 'Google, Microsoft, Meta, Amazon',
      targetRoles: 'Software Engineer, Full Stack Developer',
      useDemoResume: false,
      useDemoGithub: false,
    };
    
    setFormData(demoData);
    toast.success('Demo data filled! ✨');
  };

  const useDemoResume = () => {
    const demoResumeText = `JOHN DOE
Software Engineering Student | Stanford University

EDUCATION
Stanford University, B.S. Computer Science | GPA: 3.8/4.0 | Expected 2025
Relevant Coursework: Data Structures, Algorithms, Machine Learning, Distributed Systems

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python, Java, C++
Frameworks: React.js, Node.js, Express, Next.js, TensorFlow
Databases: MongoDB, PostgreSQL, Redis
Cloud & Tools: AWS (EC2, S3, Lambda), Docker, Git, Kubernetes

PROJECTS
E-Commerce Platform | React, Node.js, MongoDB, Stripe | github.com/demo/ecommerce
• Built full-stack e-commerce platform with user authentication, product catalog, and payment processing
• Implemented real-time inventory management using WebSocket connections
• Deployed on AWS with Docker containerization, handling 1000+ concurrent users

Real-Time Chat Application | React, Socket.io, Redis | github.com/demo/chatapp
• Developed scalable chat application with private messaging and group channels
• Optimized message delivery using Redis pub/sub for sub-100ms latency
• Implemented JWT-based authentication and message encryption

Machine Learning Image Classifier | Python, TensorFlow, Flask | github.com/demo/ml-classifier
• Trained CNN model achieving 94% accuracy on custom dataset of 50,000 images
• Deployed REST API using Flask for real-time image classification
• Implemented data augmentation pipeline to improve model generalization

EXPERIENCE
Software Engineering Intern | Tech Startup | Summer 2024
• Developed React components for customer dashboard, improving user engagement by 35%
• Optimized backend API endpoints, reducing response time from 500ms to 120ms
• Collaborated with team of 6 engineers using Agile methodology`;

    setFormData({ 
      ...formData, 
      resumeText: demoResumeText,
      useDemoResume: true,
      resume: null 
    });
    toast.success('Demo resume loaded! ✨');
  };

  const useDemoGithub = () => {
    setFormData({ 
      ...formData, 
      githubUrl: 'DEMO_GITHUB_demostudent',
      useDemoGithub: true
    });
    toast.success('Demo GitHub data will be used! ✨');
  };

  const handleSkip = () => {
    // Provide minimal default data for skipped profile
    const defaultData = {
      skills: 'JavaScript, Web Development',
      projects: '',
      targetCompanies: '',
      targetRoles: '',
    };
    
    setFormData({ ...formData, ...defaultData });
    toast.success('Skipped! Using default profile data');
    
    // Proceed with submission using defaults
    handleSubmit(true);
  };

  const handleSubmit = async (skipValidation = false) => {
    // Validation for Step 1 (should already be validated, but double-check)
    if (!formData.university || !formData.email || !formData.major) {
      toast.error('Please fill all required fields marked with *');
      setStep(1); // Go back to step 1
      return;
    }

    // Validation for Step 3 - skills is required (unless skipping)
    if (!skipValidation && (!formData.skills || formData.skills.trim() === '')) {
      toast.error('Please enter your skills to continue (or click Skip)');
      return;
    }

    console.log('🚀 Starting profile submission...');
    console.log('API URL:', API_URL);
    
    setProcessing(true);
    setStep(4); // Move to processing animation

    try {
      const token = localStorage.getItem('token');
      console.log('Token:', token ? 'Found' : 'Missing');
      
      // Upload resume if provided (real or demo)
      let resumeData = null;
      if (formData.useDemoResume) {
        console.log('📄 Using demo resume...');
        try {
          const { data } = await axios.post(`${API_URL}/api/ai/parse-resume`, {
            useDemoResume: true,
            resumeText: formData.resumeText,
          }, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          resumeData = data;
          console.log('✅ Demo resume loaded');
        } catch (resumeError) {
          console.warn('⚠️ Demo resume failed, continuing without it:', resumeError);
        }
      } else if (formData.resume) {
        console.log('📄 Uploading real resume...');
        try {
          const resumeForm = new FormData();
          resumeForm.append('resume', formData.resume);
          
          const { data } = await axios.post(`${API_URL}/api/ai/parse-resume`, resumeForm, {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${token}`,
            },
          });
          resumeData = data;
          console.log('✅ Resume parsed');
        } catch (resumeError) {
          console.warn('⚠️ Resume parsing failed, continuing without it:', resumeError);
          // Continue without resume data
        }
      }

      // Create comprehensive profile
      const profileData = {
        university: formData.university,
        email: formData.email,
        major: formData.major,
        graduationYear: formData.graduationYear,
        portfolioUrl: formData.portfolioUrl,
        githubUrl: formData.useDemoGithub ? 'DEMO_GITHUB_demostudent' : formData.githubUrl,
        linkedinUrl: formData.linkedinUrl,
        projects: formData.projects.split(',').map((p: string) => p.trim()).filter(Boolean),
        skills: formData.skills ? formData.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : ['JavaScript', 'Web Development'],
        targetCompanies: formData.targetCompanies.split(',').map((c: string) => c.trim()).filter(Boolean),
        targetRoles: formData.targetRoles.split(',').map((r: string) => r.trim()).filter(Boolean),
        resumeParsed: resumeData?.parsed,
        useDemoGithub: formData.useDemoGithub,
      };

      console.log('🧠 Analyzing profile...');
      console.log('Profile data:', profileData);

      // AI Credibility Analysis
      const { data: analysisData } = await axios.post(
        `${API_URL}/api/ai/credibility-analysis`,
        profileData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log('✅ Analysis complete:', analysisData);

      // Save profile
      console.log('💾 Saving profile...');
      await axios.put(`${API_URL}/api/users/me`, {
        profileData: {
          ...profileData,
          credibilityScore: analysisData.score,
          niche: analysisData.niche,
        },
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log('✅ Profile saved successfully!');
      toast.success('Profile created successfully!');
      
      onComplete({
        profile: profileData,
        analysis: analysisData,
      });
    } catch (error: any) {
      console.error('❌ Error processing profile:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      const errorMessage = error.response?.data?.error || error.message || 'Failed to process profile';
      toast.error(`Error: ${errorMessage}`);
      
      setProcessing(false);
      setStep(3);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Processing Animation */}
              {step === 4 ? (
                <ProcessingAnimation />
              ) : (
                <>
                  {/* Header */}
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                          <Sparkles size={24} />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">Welcome to ReferChain!</h2>
                          <p className="text-blue-100 text-sm">Let's build your AI-powered profile</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="flex gap-2 mt-4">
                      {[1, 2, 3].map((s) => (
                        <div
                          key={s}
                          className={`flex-1 h-1 rounded-full transition-all ${
                            s <= step ? 'bg-white' : 'bg-white/30'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Form Content */}
                  <div className="p-6 space-y-6">
                    {/* Step 1: Basic Info */}
                    {step === 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                            <GraduationCap className="text-blue-600" size={24} />
                            Academic Information
                          </h3>
                          <button
                            onClick={fillDemoData}
                            className="btn-demo btn-sm flex items-center gap-1"
                          >
                            <Sparkles size={14} />
                            Fill Demo
                          </button>
                        </div>

                        <div>
                          <label className="label">University / College *</label>
                          <UniversityAutocomplete
                            value={formData.university}
                            onChange={(value) => setFormData({ ...formData, university: value })}
                            onSelect={(uni) => setFormData({ ...formData, university: uni })}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="label">Email *</label>
                            <input
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder="your@email.com"
                              className="input"
                              required
                            />
                          </div>
                          <div>
                            <label className="label">Major *</label>
                            <input
                              type="text"
                              name="major"
                              value={formData.major}
                              onChange={handleInputChange}
                              placeholder="Computer Science"
                              className="input"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="label">Graduation Year</label>
                          <select
                            name="graduationYear"
                            value={formData.graduationYear}
                            onChange={handleInputChange}
                            className="input"
                          >
                            {Array.from({ length: 6 }, (_, i) => new Date().getFullYear() + i - 1).map((year) => (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={() => {
                            if (!formData.university || !formData.email || !formData.major) {
                              toast.error('Please fill all required fields marked with *');
                              return;
                            }
                            setStep(2);
                          }}
                          className="btn-primary w-full btn-lg"
                        >
                          Continue
                        </button>
                      </motion.div>
                    )}

                    {/* Step 2: Portfolio & Links */}
                    {step === 2 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                      >
                        <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                          <Globe className="text-purple-600" size={24} />
                          Your Digital Presence
                        </h3>

                        <div>
                          <label className="label flex items-center gap-2">
                            <Upload size={16} />
                            Resume Upload (PDF/TXT) *
                          </label>
                          <input
                            type="file"
                            accept=".pdf,.txt"
                            onChange={handleFileChange}
                            className="input"
                            required={!formData.useDemoResume}
                          />
                          {formData.resume && (
                            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                              ✓ {formData.resume.name}
                            </p>
                          )}
                          {formData.useDemoResume && (
                            <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                              ✓ Using demo resume data
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={useDemoResume}
                            className="mt-2 btn-demo btn-sm flex items-center gap-1"
                          >
                            <Sparkles size={14} />
                            Use Demo Resume
                          </button>
                        </div>

                        <div>
                          <label className="label flex items-center gap-2">
                            <Github size={16} />
                            GitHub Profile URL *
                          </label>
                          <input
                            type="url"
                            name="githubUrl"
                            value={formData.useDemoGithub ? 'Using Demo GitHub Data' : formData.githubUrl}
                            onChange={handleInputChange}
                            placeholder="https://github.com/yourusername"
                            className="input"
                            required={!formData.useDemoGithub}
                            disabled={formData.useDemoGithub}
                          />
                          {formData.useDemoGithub && (
                            <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                              ✓ Using demo GitHub data (25 repos, 150+ stars, active contributions)
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={useDemoGithub}
                            className="mt-2 btn-demo btn-sm flex items-center gap-1"
                          >
                            <Sparkles size={14} />
                            Use Demo GitHub
                          </button>
                        </div>

                        <div>
                          <label className="label flex items-center gap-2">
                            <Linkedin size={16} />
                            LinkedIn Profile URL
                          </label>
                          <input
                            type="url"
                            name="linkedinUrl"
                            value={formData.linkedinUrl}
                            onChange={handleInputChange}
                            placeholder="https://linkedin.com/in/yourusername"
                            className="input"
                          />
                        </div>

                        <div>
                          <label className="label flex items-center gap-2">
                            <Globe size={16} />
                            Portfolio Website
                          </label>
                          <input
                            type="url"
                            name="portfolioUrl"
                            value={formData.portfolioUrl}
                            onChange={handleInputChange}
                            placeholder="https://yourportfolio.com"
                            className="input"
                          />
                        </div>

                        <div className="flex gap-3">
                          <button onClick={() => setStep(1)} className="btn-secondary flex-1">
                            Back
                          </button>
                          <button 
                            onClick={() => {
                              // Validate resume and GitHub
                              const hasResume = formData.resume || formData.useDemoResume;
                              const hasGithub = (formData.githubUrl && formData.githubUrl.trim()) || formData.useDemoGithub;
                              
                              if (!hasResume) {
                                toast.error('Please upload a resume or use demo resume');
                                return;
                              }
                              if (!hasGithub) {
                                toast.error('Please provide GitHub URL or use demo GitHub');
                                return;
                              }
                              setStep(3);
                            }} 
                            className="btn-primary flex-1"
                          >
                            Continue
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3: Skills & Interests */}
                    {step === 3 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                      >
                        <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                          <Brain className="text-purple-600" size={24} />
                          Skills & Career Goals
                        </h3>

                        <div>
                          <label className="label">Your Skills (comma-separated)</label>
                          <textarea
                            name="skills"
                            value={formData.skills}
                            onChange={handleInputChange}
                            placeholder="React, Python, Node.js, Machine Learning"
                            className="input min-h-[80px]"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            💡 AI will analyze these to find best matches (or click Skip below)
                          </p>
                        </div>

                        <div>
                          <label className="label">Projects (comma-separated)</label>
                          <textarea
                            name="projects"
                            value={formData.projects}
                            onChange={handleInputChange}
                            placeholder="E-commerce Website, ML Model for Prediction"
                            className="input min-h-[80px]"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Optional but recommended for better matching
                          </p>
                        </div>

                        <div>
                          <label className="label">Target Companies (comma-separated)</label>
                          <input
                            type="text"
                            name="targetCompanies"
                            value={formData.targetCompanies}
                            onChange={handleInputChange}
                            placeholder="Google, Microsoft, Amazon"
                            className="input"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Optional - helps match you with alumni from these companies
                          </p>
                        </div>

                        <div>
                          <label className="label">Target Roles (comma-separated)</label>
                          <input
                            type="text"
                            name="targetRoles"
                            value={formData.targetRoles}
                            onChange={handleInputChange}
                            placeholder="Software Engineer, Data Scientist"
                            className="input"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Optional - helps match you with alumni in these roles
                          </p>
                        </div>

                        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4">
                          <div className="flex items-start gap-3">
                            <Zap className="text-purple-600 flex-shrink-0 mt-1" size={20} />
                            <div>
                              <p className="text-sm font-semibold text-purple-900 mb-1">
                                AI-Powered Analysis
                              </p>
                              <p className="text-xs text-purple-700">
                                Our Gemini 2.0 Flash AI will analyze your profile, calculate credibility scores, 
                                identify your niche, and match you with the most compatible alumni using real ML embeddings!
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex gap-3">
                            <button onClick={() => setStep(2)} className="btn-secondary flex-1">
                              Back
                            </button>
                            <button
                              onClick={() => handleSubmit(false)}
                              disabled={processing}
                              className="btn-primary flex-1 btn-lg"
                            >
                              {processing ? 'Processing...' : 'Complete Profile'}
                            </button>
                          </div>
                          
                          <button
                            onClick={handleSkip}
                            disabled={processing}
                            className="w-full px-4 py-2 text-sm text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                          >
                            Skip & Use Default Profile
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Processing Animation Component
function ProcessingAnimation() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { icon: Upload, text: 'Parsing your resume...', color: 'blue' },
    { icon: Brain, text: 'Analyzing skills & experience...', color: 'purple' },
    { icon: Sparkles, text: 'Calculating credibility score...', color: 'pink' },
    { icon: Zap, text: 'Identifying your niche...', color: 'yellow' },
    { icon: Users, text: 'Matching with alumni...', color: 'green' },
  ];

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-12 flex flex-col items-center justify-center min-h-[500px]">
      {/* Main Animation */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="relative w-32 h-32 mb-8"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-full opacity-20 blur-xl" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Brain size={48} className="text-purple-600" />
        </div>
      </motion.div>

      {/* Steps */}
      <div className="space-y-4 w-full max-w-md">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index <= currentStep;
          const isCompleted = index < currentStep;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: isActive ? 1 : 0.3, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-center gap-4 p-4 rounded-lg ${
                isActive ? 'bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200' : 'bg-gray-50'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? 'bg-green-500'
                    : isActive
                    ? 'bg-purple-600 animate-pulse'
                    : 'bg-gray-300'
                }`}
              >
                {isCompleted ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-white"
                  >
                    ✓
                  </motion.div>
                ) : (
                  <Icon size={20} className="text-white" />
                )}
              </div>
              <p
                className={`text-sm font-medium ${
                  isActive ? 'text-purple-900' : 'text-gray-500'
                }`}
              >
                {step.text}
              </p>
            </motion.div>
          );
        })}
      </div>

      <motion.p
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-sm text-gray-500 mt-8"
      >
        Powered by Google Gemini 2.0 Flash AI
      </motion.p>
    </div>
  );
}

// Missing import
import { Users } from 'lucide-react';

