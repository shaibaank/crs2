import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Briefcase, MapPin, Award, TrendingUp, CheckCircle, Mail, Linkedin, Github, Globe, Calendar, Star } from 'lucide-react';

interface AlumniProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  alumni: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
    email?: string;
    company?: string;
    role?: string;
    trustScore?: number;
    verified?: boolean;
    skills?: string[];
    batch?: string;
    bio?: string;
    yearsExperience?: number;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    profile?: {
      company: string;
      role: string;
      trustScore: number;
      verified: boolean;
      skills?: string[];
      batch?: string;
      bio?: string;
      yearsExperience?: number;
    };
  };
  matchDetails?: {
    matchScore: number;
    reasonBullets: string[];
    recommendation: string;
    specificConnections?: string[];
  };
  onRequestMentorship: () => void;
}

export default function AlumniProfileModal({
  isOpen,
  onClose,
  alumni,
  matchDetails,
  onRequestMentorship,
}: AlumniProfileModalProps) {
  // Handle both nested (profile) and flat structure
  const profile = alumni.profile || {
    company: alumni.company,
    role: alumni.role,
    trustScore: alumni.trustScore || 70,
    verified: alumni.verified || false,
    skills: alumni.skills,
    batch: alumni.batch,
    bio: alumni.bio,
    yearsExperience: alumni.yearsExperience,
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          >
            {/* Modal */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header with gradient background */}
              <div className="relative bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 p-8 pb-20">
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full transition-all"
                >
                  <X size={24} className="text-white" />
                </button>

                {/* Profile Header */}
                <div className="flex items-start gap-6">
                  <div className="relative">
                    <img
                      src={alumni.avatar}
                      alt={`${alumni.firstName} ${alumni.lastName}`}
                      className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
                    />
                    {profile.verified && (
                      <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center border-4 border-white">
                        <CheckCircle size={20} className="text-white" fill="currentColor" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-white">
                    <h2 className="text-3xl font-bold mb-2">
                      {alumni.firstName} {alumni.lastName}
                    </h2>
                    <div className="flex items-center gap-2 text-lg mb-3">
                      <Briefcase size={18} />
                      <span className="font-medium">{profile.role}</span>
                      <span className="opacity-75">•</span>
                      <span>{profile.company}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      {profile.batch && (
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          <span>Batch {profile.batch}</span>
                        </div>
                      )}
                      {profile.yearsExperience && (
                        <div className="flex items-center gap-1">
                          <Award size={16} />
                          <span>{profile.yearsExperience}+ years experience</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Match Score Banner (if available) */}
              {matchDetails && (
                <div className="relative -mt-12 mx-8 bg-white rounded-xl shadow-lg p-6 border-2 border-purple-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg">
                        <Star className="text-purple-600" size={24} />
                        <span className="text-2xl font-bold text-purple-900">
                          {matchDetails.matchScore}%
                        </span>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 font-medium">Match Score</p>
                        <p className="text-xs text-gray-400">
                          {matchDetails.recommendation === 'direct_referral'
                            ? '✅ Ready for Direct Referral'
                            : matchDetails.recommendation === 'mentorship_first'
                            ? '🤝 Build Relationship First'
                            : '📚 Skill Up Opportunity'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 rounded-lg">
                      <Award size={18} className="text-yellow-600" />
                      <span className="text-sm font-semibold text-yellow-900">
                        Trust Score: {profile.trustScore}/100
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Content */}
              <div className="p-8 space-y-6">
                {/* Why This Match (Enhanced) */}
                {matchDetails && matchDetails.specificConnections && (
                  <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6 border border-purple-200">
                    <h3 className="text-lg font-bold text-purple-900 mb-4 flex items-center gap-2">
                      <TrendingUp size={20} />
                      Why You're a Great Match
                    </h3>
                    <div className="space-y-3">
                      {matchDetails.specificConnections.map((connection, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {index + 1}
                          </div>
                          <p className="text-gray-700 leading-relaxed">{connection}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Reasoning */}
                {matchDetails && matchDetails.reasonBullets.length > 0 && (
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">AI Analysis</h3>
                    <ul className="space-y-2">
                      {matchDetails.reasonBullets.map((reason, index) => (
                        <li key={index} className="flex items-start gap-2 text-gray-700">
                          <span className="text-purple-600 mt-0.5 flex-shrink-0">✓</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Bio */}
                {profile.bio && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">About</h3>
                    <p className="text-gray-700 leading-relaxed">{profile.bio}</p>
                  </div>
                )}

                {/* Skills */}
                {profile.skills && profile.skills.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Skills & Expertise</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 rounded-lg text-sm font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Social Links (placeholder - you can add these to mockDb) */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Connect</h3>
                  <div className="flex gap-3">
                    {alumni.email && (
                      <a
                        href={`mailto:${alumni.email}`}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        <Mail size={18} />
                        <span className="text-sm">Email</span>
                      </a>
                    )}
                    {alumni.linkedinUrl && (
                      <a
                        href={alumni.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
                      >
                        <Linkedin size={18} />
                        <span className="text-sm">LinkedIn</span>
                      </a>
                    )}
                    {alumni.githubUrl && (
                      <a
                        href={alumni.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg transition-colors"
                      >
                        <Github size={18} />
                        <span className="text-sm">GitHub</span>
                      </a>
                    )}
                    {alumni.portfolioUrl && (
                      <a
                        href={alumni.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-purple-100 hover:bg-purple-200 rounded-lg transition-colors"
                      >
                        <Globe size={18} />
                        <span className="text-sm">Portfolio</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      onRequestMentorship();
                      onClose();
                    }}
                    className="flex-1 btn-primary py-3 text-base"
                  >
                    Request Mentorship
                  </button>
                  <button onClick={onClose} className="px-6 btn-outline">
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}




