import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { adminAPI } from '@/lib/api';
import { BarChart, TrendingUp, Users, Award, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    fetchMetrics();
  }, [isAuthenticated, user, router]);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const { data } = await adminAPI.getMetrics();
      setMetrics(data);
    } catch (error) {
      toast.error('Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const { data } = await adminAPI.exportReferrals();
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `referrals-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Export downloaded!');
    } catch (error) {
      toast.error('Export failed');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Head>
        <title>Admin Dashboard - ReferChain</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <BarChart className="text-primary-600" />
                Analytics Dashboard
              </h1>
              <p className="text-gray-600 mt-2">Platform-wide metrics and insights</p>
            </div>
            <button onClick={handleExport} className="btn-primary flex items-center gap-2">
              <Download size={18} />
              Export CSV
            </button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card bg-primary-50 border-primary-200">
              <p className="text-sm text-primary-700 font-medium">Total Referrals</p>
              <p className="text-3xl font-bold text-primary-900 mt-2">
                {metrics.referrals?.total || 0}
              </p>
            </div>

            <div className="card bg-success-50 border-success-200">
              <p className="text-sm text-success-700 font-medium">Conversion Rate</p>
              <p className="text-3xl font-bold text-success-900 mt-2">
                {metrics.referrals?.conversionRate || 0}%
              </p>
            </div>

            <div className="card bg-secondary-50 border-secondary-200">
              <p className="text-sm text-secondary-700 font-medium">Avg Match Score</p>
              <p className="text-3xl font-bold text-secondary-900 mt-2">
                {metrics.avgMatchScore || 0}
              </p>
            </div>

            <div className="card bg-warning-50 border-warning-200">
              <p className="text-sm text-warning-700 font-medium">Total Mentorships</p>
              <p className="text-3xl font-bold text-warning-900 mt-2">
                {metrics.mentorships?.total || 0}
              </p>
            </div>
          </div>

          {/* Referrals by Status */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Referrals by Status</h2>
            <div className="space-y-3">
              {metrics.referrals?.byStatus?.map((item: any) => (
                <div key={item.status} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary-600" />
                    <span className="text-sm text-gray-700">{item.status.replace(/_/g, ' ')}</span>
                  </div>
                  <span className="font-semibold text-gray-900">{item._count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* User Distribution */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users size={20} />
              User Distribution
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {metrics.users?.map((item: any) => (
                <div key={item.role} className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-600 capitalize">{item.role.toLowerCase()}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{item._count}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Top Alumni Leaderboard */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Award size={20} />
              Top Alumni by Trust Score
            </h2>
            <div className="space-y-3">
              {metrics.topAlumni?.map((alumni: any, index: number) => (
                <div
                  key={alumni.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <img
                      src={alumni.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${alumni.id}`}
                      alt={alumni.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{alumni.name}</p>
                      <p className="text-sm text-gray-600">{alumni.company}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <TrendingUp size={16} className="text-primary-600" />
                      <span className="font-bold text-primary-600">{alumni.trustScore}</span>
                    </div>
                    <p className="text-xs text-gray-500">Trust Score</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}






