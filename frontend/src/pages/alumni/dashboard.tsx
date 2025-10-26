import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { mentorshipAPI, referralsAPI, usersAPI } from '@/lib/api';
import { Users, Award, TrendingUp, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AlumniDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [stats, setStats] = useState({
    pendingRequests: 0,
    completedMentorships: 0,
    referralsIssued: 0,
    trustScore: 50,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ALUMNI') {
      router.push('/');
      return;
    }

    fetchStats();
  }, [isAuthenticated, user, router]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      const [requestsRes, referralsRes, profileRes] = await Promise.all([
        mentorshipAPI.getRequests(),
        referralsAPI.getAll(),
        usersAPI.getMe(),
      ]);

      const requests = requestsRes.data.requests || [];
      const referrals = referralsRes.data.referrals || [];
      const profile = profileRes.data.user;

      setStats({
        pendingRequests: requests.filter((r: any) => r.status === 'REQUESTED').length,
        completedMentorships: requests.filter((r: any) => r.status === 'COMPLETED').length,
        referralsIssued: referrals.length,
        trustScore: profile.alumniProfile?.trustScore || 50,
      });
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Alumni Dashboard - ReferChain</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          {/* Welcome */}
          <div className="card bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">
                  Welcome back, {user?.firstName}!
                </h1>
                <p className="text-primary-100 mt-2">
                  Your mentorship is making a difference 🎓
                </p>
              </div>
              <div className="hidden md:block">
                <img
                  src="https://opendoodles.s3-us-west-1.amazonaws.com/standing.svg"
                  alt="Welcome"
                  className="w-32 h-32 opacity-90"
                />
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card bg-warning-50 border-warning-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-warning-700 font-medium">Pending Requests</p>
                  <p className="text-3xl font-bold text-warning-900 mt-2">
                    {stats.pendingRequests}
                  </p>
                </div>
                <div className="w-12 h-12 bg-warning-200 rounded-full flex items-center justify-center">
                  <Users className="text-warning-600" size={24} />
                </div>
              </div>
              {stats.pendingRequests > 0 && (
                <button
                  onClick={() => router.push('/alumni/requests')}
                  className="mt-4 text-sm text-warning-700 hover:text-warning-900 font-medium"
                >
                  Review requests →
                </button>
              )}
            </div>

            <div className="card bg-success-50 border-success-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-success-700 font-medium">Completed</p>
                  <p className="text-3xl font-bold text-success-900 mt-2">
                    {stats.completedMentorships}
                  </p>
                </div>
                <div className="w-12 h-12 bg-success-200 rounded-full flex items-center justify-center">
                  <Calendar className="text-success-600" size={24} />
                </div>
              </div>
            </div>

            <div className="card bg-primary-50 border-primary-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-primary-700 font-medium">Referrals Issued</p>
                  <p className="text-3xl font-bold text-primary-900 mt-2">
                    {stats.referralsIssued}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-200 rounded-full flex items-center justify-center">
                  <Award className="text-primary-600" size={24} />
                </div>
              </div>
            </div>

            <div className="card bg-secondary-50 border-secondary-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-secondary-700 font-medium">Trust Score</p>
                  <p className="text-3xl font-bold text-secondary-900 mt-2">
                    {stats.trustScore}
                  </p>
                </div>
                <div className="w-12 h-12 bg-secondary-200 rounded-full flex items-center justify-center">
                  <TrendingUp className="text-secondary-600" size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => router.push('/alumni/requests')}
                className="btn-primary text-left flex items-start justify-between p-6"
              >
                <div>
                  <h3 className="font-semibold mb-1">Review Requests</h3>
                  <p className="text-sm opacity-90">
                    {stats.pendingRequests} students waiting for your response
                  </p>
                </div>
                <Users size={24} />
              </button>

              <button
                onClick={() => router.push('/alumni/referrals')}
                className="btn-outline text-left flex items-start justify-between p-6"
              >
                <div>
                  <h3 className="font-semibold mb-1">Manage Referrals</h3>
                  <p className="text-sm text-gray-600">
                    View and issue new referrals
                  </p>
                </div>
                <Award size={24} />
              </button>
            </div>
          </div>

          {/* Trust Score Info */}
          <div className="card bg-gradient-to-r from-secondary-50 to-primary-50">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                <TrendingUp className="text-secondary-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Your Trust Score</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Your trust score increases when you:
                </p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Complete mentorship sessions (+5 points)</li>
                  <li>• Receive positive feedback (+10 points)</li>
                  <li>• Successfully refer students who get hired (+20 points)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}






