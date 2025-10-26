import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, CheckCircle, TrendingUp } from 'lucide-react';

interface MatchCardProps {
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
        batch: string;
        trustScore: number;
        verified: boolean;
        bio?: string;
      };
      // Flat structure (from AI matching)
      company?: string;
      role?: string;
      batch?: string;
      trustScore?: number;
      verified?: boolean;
      bio?: string;
    };
    matchScore: number;
    explanation: {
      skillOverlap: string[];
      companyMatch: boolean;
      roleMatch: boolean;
      trustScore: number;
      reasonSummary: string;
    };
  };
  onRequestMentorship: () => void;
}

export default function MatchCard({ match, onRequestMentorship }: MatchCardProps) {
  const { alumni, matchScore, explanation } = match;
  
  // Handle both nested (profile) and flat structure from backend
  const profile = alumni.profile || {
    company: alumni.company,
    role: alumni.role,
    batch: alumni.batch,
    trustScore: alumni.trustScore || 70,
    verified: alumni.verified || false,
    bio: alumni.bio,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
      className="card cursor-pointer"
    >
      <div className="flex items-start space-x-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <img
            src={alumni.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(alumni.id)}`}
            alt={`${alumni.firstName} ${alumni.lastName}`}
            className="w-16 h-16 rounded-full"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(alumni.firstName + ' ' + alumni.lastName)}&background=6366f1&color=fff`;
            }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                {alumni.firstName} {alumni.lastName}
                {profile.verified && (
                  <CheckCircle size={16} className="text-primary-600" />
                )}
              </h3>
              <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                <Briefcase size={14} />
                {profile.role} at {profile.company}
              </p>
            </div>

            {/* Match Score */}
            <div className="flex-shrink-0 text-right">
              <div className="flex items-center gap-1 text-primary-600 font-bold text-lg">
                <TrendingUp size={18} />
                {matchScore}%
              </div>
              <p className="text-xs text-gray-500">Match</p>
            </div>
          </div>

          {/* Bio */}
          {profile.bio && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">{profile.bio}</p>
          )}

          {/* Explanation */}
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-700 leading-relaxed">
              <span className="font-medium">Why this match: </span>
              {explanation.reasonSummary}
            </p>

            {/* Skills */}
            {explanation.skillOverlap.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {explanation.skillOverlap.slice(0, 4).map((skill) => (
                  <span key={skill} className="badge badge-primary text-xs">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-4 flex gap-2">
            <button onClick={onRequestMentorship} className="btn-primary flex-1">
              Request Mentorship
            </button>
            <button className="btn-outline">View Profile</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}


