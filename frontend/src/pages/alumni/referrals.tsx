import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { referralsAPI } from '@/lib/api';
import { Award, Copy } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AlumniReferralsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ALUMNI') {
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
    toast.success('Token copied!');
  };

  return (
    <>
      <Head>
        <title>My Referrals - ReferChain</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Referrals</h1>
              <p className="text-gray-600 mt-2">Track referrals you've issued</p>
            </div>
            <Award className="text-primary-600" size={32} />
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
              <p className="text-gray-600">Start by reviewing mentorship requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {referrals.map((referral) => (
                <div key={referral.id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900">
                        {referral.student.firstName} {referral.student.lastName}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {referral.job.title} at {referral.job.company}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Issued {format(new Date(referral.createdAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <span className="badge badge-primary">{referral.status.replace(/_/g, ' ')}</span>
                  </div>

                  {referral.token && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">Verification Token</p>
                          <p className="font-mono text-sm text-gray-700 truncate">
                            {referral.token.substring(0, 50)}...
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
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}






