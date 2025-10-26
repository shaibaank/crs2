import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { mentorshipAPI } from '@/lib/api';
import { Clock, CheckCircle, XCircle, Calendar, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function RequestsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'STUDENT') {
      router.push('/');
      return;
    }

    fetchRequests();
  }, [isAuthenticated, user, router]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const { data } = await mentorshipAPI.getRequests();
      setRequests(data.requests || []);
    } catch (error) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { icon: any; class: string; text: string }> = {
      REQUESTED: { icon: Clock, class: 'badge-warning', text: 'Pending' },
      ACCEPTED: { icon: CheckCircle, class: 'badge-success', text: 'Accepted' },
      SCHEDULED: { icon: Calendar, class: 'badge-primary', text: 'Scheduled' },
      COMPLETED: { icon: CheckCircle, class: 'badge-success', text: 'Completed' },
      DECLINED: { icon: XCircle, class: 'badge-error', text: 'Declined' },
    };

    const variant = variants[status] || variants.REQUESTED;
    const Icon = variant.icon;

    return (
      <span className={`badge ${variant.class} flex items-center gap-1`}>
        <Icon size={14} />
        {variant.text}
      </span>
    );
  };

  return (
    <>
      <Head>
        <title>My Requests - ReferChain</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Mentorship Requests</h1>
            <p className="text-gray-600 mt-2">Track your mentorship connections</p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : requests.length === 0 ? (
            <div className="card text-center py-12">
              <img
                src="https://opendoodles.s3-us-west-1.amazonaws.com/meditating.svg"
                alt="No requests"
                className="w-48 h-48 mx-auto mb-6 opacity-50"
              />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No requests yet</h3>
              <p className="text-gray-600 mb-6">Start by discovering and connecting with alumni</p>
              <button
                onClick={() => router.push('/student/discover')}
                className="btn-primary"
              >
                Discover Alumni
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => {
                const alumni = request.alumni || {
                  id: request.alumniId || 'unknown',
                  firstName: 'Unknown',
                  lastName: 'Alumni',
                  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.alumniId || 'default'}`,
                  alumniProfile: {
                    company: 'Unknown Company',
                    role: 'Unknown Role',
                  },
                };
                
                return (
                  <div key={request.id} className="card">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <img
                          src={alumni.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${alumni.id}`}
                          alt={alumni.firstName}
                          className="w-12 h-12 rounded-full"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {alumni.firstName} {alumni.lastName}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {alumni.alumniProfile?.role || 'Alumni'} at {alumni.alumniProfile?.company || 'Company'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Requested {format(new Date(request.createdAt), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(request.status)}
                    </div>

                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-2">
                      <MessageSquare size={16} className="text-gray-500 mt-1" />
                      <p className="text-sm text-gray-700">{request.message}</p>
                    </div>
                  </div>

                  {request.status === 'SCHEDULED' && request.scheduledAt && (
                    <div className="bg-primary-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-primary-900">
                            Meeting Scheduled
                          </p>
                          <p className="text-xs text-primary-700 mt-1">
                            {format(new Date(request.scheduledAt), 'EEEE, MMM d, yyyy - h:mm a')}
                          </p>
                        </div>
                        {request.meetingUrl && (
                          <a
                            href={request.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary btn-sm"
                          >
                            Join Meeting
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                    {request.status === 'COMPLETED' && (
                      <div className="border-t border-gray-200 pt-4 mt-4">
                        <p className="text-sm text-gray-600 mb-3">
                          How was your mentorship session?
                        </p>
                        <button className="btn-primary btn-sm">Leave Feedback</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}





