import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { mentorshipAPI } from '@/lib/api';
import toast from 'react-hot-toast';

interface MentorshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  alumni: {
    id: string;
    firstName: string;
    lastName: string;
    profile?: {
      company: string;
      role: string;
    };
    company?: string;
    role?: string;
  };
}

export default function MentorshipModal({ isOpen, onClose, alumni }: MentorshipModalProps) {
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const targetCompany = alumni.profile?.company || alumni.company || 'Unknown Company';
      
      const response = await mentorshipAPI.createRequest({
        alumniId: alumni.id,
        targetCompany,
        targetRole,
        message,
        proposedSlots: [
          new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        ],
      });

      toast.success(`✅ Mentorship request sent to ${alumni.firstName}!`);
      console.log('Request created:', response.data);
      onClose();
      setMessage('');
      setTargetRole('');
    } catch (error: any) {
      console.error('Mentorship request error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to send request';
      toast.error(`❌ ${errorMsg}`);
    } finally {
      setLoading(false);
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
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Request Mentorship</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Connect with {alumni.firstName} {alumni.lastName}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Target Role</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Software Engineer"
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="label">
                    Message <span className="text-gray-500">(Share your goals)</span>
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Hi! I'm interested in learning about your role at..."
                    className="input min-h-[120px] resize-none"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {message.length}/500 characters
                  </p>
                </div>

                <div className="bg-primary-50 rounded-lg p-3">
                  <p className="text-sm text-primary-900">
                    💡 <span className="font-medium">Tip:</span> Be specific about what you'd
                    like to learn or discuss. Personalized messages get better responses!
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary flex-1"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                    disabled={loading || !message.trim()}
                  >
                    {loading ? 'Sending...' : 'Send Request'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}





