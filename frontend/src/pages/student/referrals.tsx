import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { referralsAPI } from '@/lib/api';
import { Briefcase, ExternalLink, Copy, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function ReferralsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'STUDENT') {
      router.push('/');
      return;
    }

    fetchReferrals();
  }, [isAuthenticated, user, router]);

  const fetchReferrals = async () => {
    try {
      setLoading(true);
      const { data } = await referralsAPI.getAll();
      setReferrals(data.referrals || []);
    } catch (error) {
      toast.error('Failed to load referrals');
    } finally {
      setLoading(false);
    }
  };

  const copyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    toast.success('Token copied to clipboard!');
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'badge-warning',
      ACCEPTED: 'badge-primary',
      ISSUED: 'badge-primary',
      INTERVIEW_SCHEDULED: 'badge-primary',
      OFFER_RECEIVED: 'badge-success',
      HIRED: 'badge-success',
      REJECTED: 'badge-error',
    };
    return colors[status] || 'badge-warning';
  };

  return (
    <>
      <Head>
        <title>My Referrals - ReferChain</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Referrals</h1>
            <p className="text-gray-600 mt-2">Track your referral applications</p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : referrals.length === 0 ? (
            <div className="card text-center py-12">
              <img
                src="https://opendoodles.s3-us-west-1.amazonaws.com/sitting.svg"
                alt="No referrals"
                className="w-48 h-48 mx-auto mb-6 opacity-50"
              />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No referrals yet</h3>
              <p className="text-gray-600 mb-6">
                Build relationships with alumni first, then request referrals
              </p>
              <button
                onClick={() => router.push('/student/discover')}
                className="btn-primary"
              >
                Discover Alumni
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {referrals.map((referral) => (
                <div key={referral.id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase size={20} className="text-primary-600" />
                        <h3 className="font-semibold text-lg text-gray-900">
                          {referral.job.title}
                        </h3>
                      </div>
                      <p className="text-gray-600">{referral.job.company}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Referred by {referral.alumni.firstName} {referral.alumni.lastName}
                      </p>
                    </div>
                    <span className={`badge ${getStatusColor(referral.status)}`}>
                      {referral.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {referral.token && referral.status !== 'PENDING' && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">Verification Token</p>
                          <p className="font-mono text-sm text-gray-700 truncate">
                            {referral.token.substring(0, 40)}...
                          </p>
                        </div>
                        <button
                          onClick={() => copyToken(referral.token)}
                          className="btn-ghost btn-sm ml-4"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  )}

                  {referral.status === 'INTERVIEW_SCHEDULED' && referral.interviewDate && (
                    <div className="bg-primary-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="text-primary-600" size={20} />
                        <div>
                          <p className="text-sm font-medium text-primary-900">
                            Interview Scheduled
                          </p>
                          <p className="text-xs text-primary-700 mt-1">
                            {format(new Date(referral.interviewDate), 'EEEE, MMM d, yyyy - h:mm a')}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {referral.job.applyUrl && (
                    <a
                      href={referral.job.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline btn-sm flex items-center gap-2 w-fit"
                    >
                      View Job Posting
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}






