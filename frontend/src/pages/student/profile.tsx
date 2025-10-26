import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import ResumeUpload from '@/components/ResumeUpload';
import { useAuthStore } from '@/store/authStore';
import { User, Sparkles, Github, Linkedin } from 'lucide-react';

export default function StudentProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [parsedData, setParsedData] = useState<any>(null);

  React.useEffect(() => {
    if (!isAuthenticated || user?.role !== 'STUDENT') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  return (
    <>
      <Head>
        <title>My Profile - ReferChain</title>
      </Head>

      <Layout>
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="card bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <User size={40} />
              </div>
              <div>
                <h1 className="text-3xl font-bold">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-blue-100 mt-1">Student Profile</p>
              </div>
            </div>
          </div>

          {/* AI Resume Parser */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <ResumeUpload onParseComplete={(data) => setParsedData(data)} />
            </div>

            {/* Quick Links */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="text-purple-600" size={20} />
                Enhance Your Profile
              </h3>
              <div className="space-y-3">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-purple-600 hover:bg-purple-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Github size={20} className="text-gray-600" />
                    <span className="text-sm font-medium">Connect GitHub</span>
                  </div>
                  <span className="text-xs text-gray-500">+25% match score</span>
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Linkedin size={20} className="text-gray-600" />
                    <span className="text-sm font-medium">Connect LinkedIn</span>
                  </div>
                  <span className="text-xs text-gray-500">+15% match score</span>
                </a>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                  <p className="text-sm text-purple-900 font-medium mb-2">
                    💡 Pro Tip
                  </p>
                  <p className="text-xs text-purple-700">
                    Upload your resume to get AI-powered matches and automatic skill extraction powered by Google Gemini!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Parsed Data Preview */}
          {parsedData && (
            <div className="card bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="text-purple-600" size={20} />
                AI-Enhanced Profile
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Skills Detected:</span>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {parsedData.parsed?.skills?.map((skill: string) => (
                      <span key={skill} className="badge bg-purple-100 text-purple-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600">Profile Summary:</span>
                  <p className="mt-2 text-gray-700 font-mono text-xs bg-white p-2 rounded">
                    {parsedData.profileSummary}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => router.push('/student/discover')}
              className="btn-primary flex-1"
            >
              Discover Alumni Matches
            </button>
            <button className="btn-outline">Save Profile</button>
          </div>
        </div>
      </Layout>
    </>
  );
}






