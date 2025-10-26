import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Briefcase, TrendingUp, Brain, Sparkles, Award, Eye } from 'lucide-react';
import AlumniProfileModal from './AlumniProfileModal';

interface AIMatchCardProps {
  match: {
    alumni: {
      id: string;
      firstName: string;
      lastName: string;
      avatar?: string;
      // Support both nested and flat structure
      profile?: {
        company: string;
        role: string;
        trustScore: number;
        verified: boolean;
        skills?: string[];
        batch?: string;
      };
      // Flat structure (from AI matching)
      company?: string;
      role?: string;
      trustScore?: number;
      verified?: boolean;
      skills?: string[];
      batch?: string;
    };
    match_score: number;
    reason_bullets: string[];
    specific_connections?: string[];
    recommendation: 'direct_referral' | 'mentorship_first' | 'upskill';
    embedding_similarity: number;
  };
  onRequestMentorship: () => void;
}

export default function AIMatchCard({ match, onRequestMentorship }: AIMatchCardProps) {
  const { alumni } = match;
  const matchPercentage = Math.round(match.match_score * 100);
  const semanticSimilarity = Math.round(match.embedding_similarity * 100);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Handle both nested (profile) and flat structure from backend
  const profile = alumni.profile || {
    company: alumni.company,
    role: alumni.role,
    trustScore: alumni.trustScore || 70,
    verified: alumni.verified || false,
    skills: alumni.skills,
    batch: alumni.batch,
  };

  const recommendationConfig = {
    direct_referral: {
      label: 'Direct Referral',
      color: 'green',
      icon: Award,
    },
    mentorship_first: {
      label: 'Mentorship First',
      color: 'blue',
      icon: TrendingUp,
    },
    upskill: {
      label: 'Build Skills',
      color: 'yellow',
      icon: Sparkles,
    },
  };

  const config = recommendationConfig[match.recommendation];
  const RecommendationIcon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
      className="card hover:border-purple-300 transition-all duration-300 relative overflow-hidden"
    >
      {/* AI Badge */}
      <div className="absolute top-4 right-4 px-3 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold rounded-full flex items-center gap-1 shadow-lg">
        <Brain size={12} />
        AI Match
      </div>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Left: Avatar */}
        <div className="flex-shrink-0">
          <div className="relative">
            <img
              src={alumni.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(alumni.id)}`}
              alt={`${alumni.firstName} ${alumni.lastName}`}
              className="w-20 h-20 rounded-full border-4 border-purple-100"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(alumni.firstName + ' ' + alumni.lastName)}&background=8b5cf6&color=fff`;
              }}
            />
            {profile.verified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center border-2 border-white">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* Middle: Info */}
        <div className="flex-1 min-w-0">
          {/* Name & Match Score */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {alumni.firstName} {alumni.lastName}
              </h3>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Briefcase size={14} />
                <span className="font-medium">{profile.role}</span>
                <span className="text-gray-400">•</span>
                <span>{profile.company}</span>
              </div>
            </div>

            {/* Match Score Badge */}
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg">
                <Brain size={16} className="text-purple-600" />
                <span className="text-lg font-bold text-purple-900">{matchPercentage}%</span>
              </div>
              <span className="text-xs text-gray-500">Match Score</span>
            </div>
          </div>

          {/* AI Reasoning - Why this match */}
          <div className="space-y-2 mb-4">
            <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide flex items-center gap-1">
              <Sparkles size={12} />
              Why This Match
            </p>
            <ul className="space-y-1.5">
              {(match.specific_connections && match.specific_connections.length > 0 
                ? match.specific_connections 
                : match.reason_bullets
              ).slice(0, 3).map((reason, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-purple-600 mt-0.5 flex-shrink-0">✓</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recommendation Badge */}
          <div className="flex items-center gap-3 mb-4">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
                config.color === 'green'
                  ? 'bg-green-100 text-green-800'
                  : config.color === 'blue'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}
            >
              <RecommendationIcon size={14} />
              {config.label}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Brain size={12} />
              <span>{semanticSimilarity}% Semantic Similarity</span>
            </div>
          </div>

          {/* Skills (if available) */}
          {profile.skills && profile.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {profile.skills.slice(0, 5).map((skill, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
                >
                  {skill}
                </span>
              ))}
              {profile.skills.length > 5 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-md">
                  +{profile.skills.length - 5} more
                </span>
              )}
            </div>
          )}

          {/* Trust Score */}
          <div className="flex items-center gap-2 text-sm mb-4">
            <div className="flex items-center gap-1">
              <Award size={14} className="text-yellow-500" />
              <span className="text-gray-600">Trust Score:</span>
              <span className="font-semibold text-gray-900">{profile.trustScore}/100</span>
            </div>
            {profile.batch && (
              <>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">Batch {profile.batch}</span>
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onRequestMentorship}
              className="btn-primary flex-1"
            >
              Request Mentorship
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="btn-outline flex items-center gap-2"
            >
              <Eye size={16} />
              View Profile
            </button>
          </div>
        </div>
      </div>

      {/* Decorative Gradient Line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600" />

      {/* Profile Modal */}
      <AlumniProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        alumni={alumni}
        matchDetails={{
          matchScore: matchPercentage,
          reasonBullets: match.reason_bullets,
          recommendation: match.recommendation,
          specificConnections: match.specific_connections || match.reason_bullets.slice(0, 3), // Use specific connections or fallback
        }}
        onRequestMentorship={onRequestMentorship}
      />
    </motion.div>
  );
}
