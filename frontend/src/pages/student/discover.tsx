import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { matchingAPI } from '@/lib/api';
import { Search, Users, TrendingUp, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DiscoverPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'STUDENT') {
      router.push('/');
      return;
    }

    fetchMatches();
  }, [isAuthenticated, user, router]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const { data } = await matchingAPI.getMatches();
      setMatches(data.matches || []);
    } catch (error) {
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const filteredMatches = matches.filter(match =>
    match.alumni?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    match.alumni?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (match.alumni?.profile?.company || match.alumni?.company || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Head>
        <title>Discover Alumni - ReferChain</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Discover Alumni</h1>
              <p className="text-gray-600 mt-2">Connect with verified alumni who can guide your journey</p>
            </div>
            
            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by name or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card bg-blue-50 border-blue-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center">
                  <Users className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-blue-700 font-medium">Available Mentors</p>
                  <p className="text-2xl font-bold text-blue-900">{matches.length}</p>
                </div>
              </div>
            </div>
            
            <div className="card bg-purple-50 border-purple-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center">
                  <Sparkles className="text-purple-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-purple-700 font-medium">AI Matches</p>
                  <p className="text-2xl font-bold text-purple-900">0</p>
                </div>
              </div>
            </div>
            
            <div className="card bg-green-50 border-green-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-200 rounded-full flex items-center justify-center">
                  <TrendingUp className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-green-700 font-medium">Match Quality</p>
                  <p className="text-2xl font-bold text-green-900">
                    {matches.length > 0 ? Math.round(matches.reduce((acc, m) => acc + (m.matchScore || 0), 0) / matches.length) : 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
              <p className="text-gray-600 mt-4">Loading alumni matches...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900">Alumni Mentors</h2>
              
              {filteredMatches.length === 0 ? (
                <div className="card text-center py-12">
                  <div className="w-48 h-48 mx-auto mb-6 opacity-50 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Search className="text-gray-400" size={48} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {searchTerm ? 'No matches found' : 'No alumni available'}
                  </h3>
                  <p className="text-gray-600">
                    {searchTerm ? 'Try adjusting your search terms' : 'Check back later for new mentors'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredMatches.map((match, index) => {
                    const alumni = match.alumni || {};
                    const profile = alumni.profile || {};
                    
                    return (
                      <div key={`match-${index}`} className="card">
                        <div className="flex items-start space-x-4">
                          {/* Avatar */}
                          <div className="flex-shrink-0">
                            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                              <Users className="text-gray-400" size={24} />
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {alumni.firstName || 'Unknown'} {alumni.lastName || 'Alumni'}
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                  {profile.role || alumni.role || 'Role'} at {profile.company || alumni.company || 'Company'}
                                </p>
                              </div>

                              {/* Match Score */}
                              <div className="flex-shrink-0 text-right">
                                <div className="flex items-center gap-1 text-primary-600 font-bold text-lg">
                                  <TrendingUp size={18} />
                                  {match.matchScore || 0}%
                                </div>
                                <p className="text-xs text-gray-500">Match</p>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-4 flex gap-2">
                              <button className="btn-primary flex-1">
                                Request Mentorship
                              </button>
                              <button className="btn-outline">View Profile</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}