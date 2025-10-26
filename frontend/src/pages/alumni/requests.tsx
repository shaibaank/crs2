import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { mentorshipAPI, referralsAPI, jobsAPI } from '@/lib/api';
import { CheckCircle, XCircle, FileText, Award } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AlumniRequestsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [requests, setRequests] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ALUMNI') {
      router.push('/');
      return;
    }

    fetchData();
  }, [isAuthenticated, user, router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [requestsRes, jobsRes] = await Promise.all([
        mentorshipAPI.getRequests(),
        jobsAPI.getAll(),
      ]);
      setRequests(requestsRes.data.requests || []);
      setJobs(jobsRes.data.jobs || []);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId: string) => {
    try {
      await mentorshipAPI.updateRequest(requestId, {
        status: 'ACCEPTED',
        scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        meetingUrl: 'https://meet.google.com/demo-meeting',
      });
      toast.success('Request accepted! Student has been notified.');
      fetchData();
    } catch (error) {
      toast.error('Failed to accept request');
    }
  };

  const handleDecline = async (requestId: string) => {
    try {
      await mentorshipAPI.updateRequest(requestId, { status: 'DECLINED' });
      toast.success('Request declined');
      fetchData();
    } catch (error) {
      toast.error('Failed to decline request');
    }
  };

  const handleIssueReferral = (request: any) => {
    setSelectedRequest(request);
    setShowReferralModal(true);
  };

  const submitReferral = async (jobId: string) => {
    if (!selectedRequest) return;

    try {
      await referralsAPI.create({
        studentId: selectedRequest.studentId,
        jobId,
        message: 'Strong candidate with great potential',
        resumeUrl: selectedRequest.student.studentProfile?.resumeUrl,
      });
      toast.success('Referral issued successfully!');
      setShowReferralModal(false);
      setSelectedRequest(null);
      router.push('/alumni/referrals');
    } catch (error) {
      toast.error('Failed to issue referral');
    }
  };

  const pendingRequests = requests.filter((r) => r.status === 'REQUESTED');
  const activeRequests = requests.filter((r) => ['ACCEPTED', 'SCHEDULED'].includes(r.status));
  const completedRequests = requests.filter((r) => r.status === 'COMPLETED');

  return (
    <>
      <Head>
        <title>Mentorship Requests - ReferChain</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mentorship Requests</h1>
            <p className="text-gray-600 mt-2">Help students achieve their career goals</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-gray-200">
            <button className="px-4 py-2 border-b-2 border-primary-600 text-primary-600 font-medium">
              Pending ({pendingRequests.length})
            </button>
            <button className="px-4 py-2 text-gray-600 hover:text-gray-900">
              Active ({activeRequests.length})
            </button>
            <button className="px-4 py-2 text-gray-600 hover:text-gray-900">
              Completed ({completedRequests.length})
            </button>
          </div>

          {/* Pending Requests */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="card text-center py-12">
              <img
                src="https://opendoodles.s3-us-west-1.amazonaws.com/meditating.svg"
                alt="No requests"
                className="w-48 h-48 mx-auto mb-6 opacity-50"
              />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">All caught up!</h3>
              <p className="text-gray-600">No pending mentorship requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    {/* Student Info */}
                    <div className="flex items-start gap-4 flex-1">
                      <img
                        src={request.student.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.student.id}`}
                        alt={request.student.firstName}
                        className="w-16 h-16 rounded-full flex-shrink-0"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-900">
                          {request.student.firstName} {request.student.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {request.student.studentProfile?.university} •{' '}
                          {request.student.studentProfile?.major}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Requested {format(new Date(request.createdAt), 'MMM d, yyyy')}
                        </p>

                        {/* Skills */}
                        {request.student.studentProfile?.skills && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {request.student.studentProfile.skills.slice(0, 5).map((skill: string) => (
                              <span key={skill} className="badge badge-primary text-xs">
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Message */}
                        <div className="bg-gray-50 rounded-lg p-4 mt-4">
                          <p className="text-sm text-gray-700 font-medium mb-2">Message:</p>
                          <p className="text-sm text-gray-600">{request.message}</p>
                          {request.targetRole && (
                            <p className="text-xs text-gray-500 mt-2">
                              Interested in: {request.targetRole}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 lg:w-48">
                      {request.student.studentProfile?.resumeUrl && (
                        <a
                          href={request.student.studentProfile.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline btn-sm flex items-center gap-2"
                        >
                          <FileText size={16} />
                          View Resume
                        </a>
                      )}
                      <button
                        onClick={() => handleAccept(request.id)}
                        className="btn-primary btn-sm flex items-center gap-2"
                      >
                        <CheckCircle size={16} />
                        Accept
                      </button>
                      <button
                        onClick={() => handleDecline(request.id)}
                        className="btn-secondary btn-sm flex items-center gap-2"
                      >
                        <XCircle size={16} />
                        Decline
                      </button>
                      <button
                        onClick={() => handleIssueReferral(request)}
                        className="btn-outline btn-sm flex items-center gap-2 text-primary-600 border-primary-600"
                      >
                        <Award size={16} />
                        Issue Referral
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Referral Modal */}
        <AnimatePresence>
          {showReferralModal && selectedRequest && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-40"
                onClick={() => setShowReferralModal(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
              >
                <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Issue Referral</h2>
                  <p className="text-sm text-gray-600 mb-4">
                    Select a job to refer {selectedRequest.student.firstName} to:
                  </p>

                  <div className="space-y-3">
                    {jobs.slice(0, 10).map((job) => (
                      <button
                        key={job.id}
                        onClick={() => submitReferral(job.id)}
                        className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-primary-600 hover:bg-primary-50 transition-colors"
                      >
                        <h3 className="font-semibold text-gray-900">{job.title}</h3>
                        <p className="text-sm text-gray-600">{job.company}</p>
                        <p className="text-xs text-gray-500 mt-1">{job.location}</p>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowReferralModal(false)}
                    className="mt-4 btn-secondary w-full"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </Layout>
    </>
  );
}






