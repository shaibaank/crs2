import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { referralsAPI } from '@/lib/api';
import { Shield, CheckCircle, AlertCircle, User, Briefcase } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function EmployerVerifyPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [token, setToken] = useState('');
  const [referral, setReferral] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setReferral(null);
    setVerified(false);

    try {
      const { data } = await referralsAPI.verify(token);
      if (data.valid) {
        setReferral(data.referral);
        setVerified(true);
        toast.success('Referral verified successfully!');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid or expired token');
      toast.error('Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!referral) return;

    try {
      await referralsAPI.updateStatus(referral.id, { status });
      toast.success('Status updated successfully');
      setReferral({ ...referral, status });
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <>
      <Head>
        <title>Verify Referral - ReferChain</title>
      </Head>

      <Layout>
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="text-primary-600" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Verify Referral Token</h1>
            <p className="text-gray-600 mt-2">
              Enter the cryptographically-signed token to verify authenticity
            </p>
          </div>

          {/* Verification Form */}
          <div className="card">
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="label">Referral Token</label>
                <textarea
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste the referral token here..."
                  className="input min-h-[120px] font-mono text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full btn-lg"
                disabled={loading || !token.trim()}
              >
                {loading ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield size={20} className="mr-2" />
                    Verify Token
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Error State */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card bg-error-50 border-error-200"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="text-error-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <h3 className="font-semibold text-error-900 mb-1">Verification Failed</h3>
                  <p className="text-sm text-error-700">{error}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Success State */}
          {verified && referral && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Verification Badge */}
              <div className="card bg-success-50 border-success-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-success-200 rounded-full flex items-center justify-center">
                    <CheckCircle className="text-success-600" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-success-900">Verified Authentic</h3>
                    <p className="text-sm text-success-700">
                      This referral token has been cryptographically verified
                    </p>
                  </div>
                </div>
              </div>

              {/* Referral Details */}
              <div className="card">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Referral Details</h3>

                {/* Student Info */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <User size={16} />
                    <span>Candidate</span>
                  </div>
                  <div className="flex items-start gap-4">
                    <img
                      src={referral.student.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${referral.student.id}`}
                      alt={referral.student.firstName}
                      className="w-16 h-16 rounded-full"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {referral.student.firstName} {referral.student.lastName}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {referral.student.email}
                      </p>
                      {referral.student.studentProfile && (
                        <>
                          <p className="text-sm text-gray-600 mt-1">
                            {referral.student.studentProfile.university} •{' '}
                            {referral.student.studentProfile.major}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {referral.student.studentProfile.skills?.slice(0, 6).map((skill: string) => (
                              <span key={skill} className="badge badge-primary text-xs">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Alumni Info */}
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <User size={16} />
                    <span>Referred By</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={referral.alumni.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${referral.alumni.id}`}
                      alt={referral.alumni.firstName}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {referral.alumni.firstName} {referral.alumni.lastName}
                      </h4>
                      {referral.alumni.alumniProfile && (
                        <p className="text-sm text-gray-600">
                          {referral.alumni.alumniProfile.role} at{' '}
                          {referral.alumni.alumniProfile.company}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Job Info */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Briefcase size={16} />
                    <span>Position</span>
                  </div>
                  <h4 className="font-semibold text-gray-900">{referral.job.title}</h4>
                  <p className="text-sm text-gray-600">{referral.job.company}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Referred on {format(new Date(referral.createdAt), 'MMMM d, yyyy')}
                  </p>
                </div>

                {/* Status */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-700 mb-3">Update Lifecycle:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['INTERVIEW_SCHEDULED', 'OFFER_RECEIVED', 'HIRED', 'REJECTED'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(status)}
                        className={`btn-sm ${
                          referral.status === status ? 'btn-primary' : 'btn-outline'
                        }`}
                        disabled={referral.status === status}
                      >
                        {status.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Info Card */}
          <div className="card bg-primary-50 border-primary-200">
            <div className="flex items-start gap-3">
              <Shield className="text-primary-600 flex-shrink-0 mt-1" size={20} />
              <div className="text-sm text-primary-900">
                <p className="font-medium mb-1">How verification works</p>
                <p className="text-primary-700">
                  Each referral token is cryptographically signed by ReferChain, ensuring it
                  cannot be forged or tampered with. The token contains verified information
                  about the candidate, referrer, and position.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}






