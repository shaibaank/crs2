import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Search, Shield, TrendingUp, Users, CheckCircle, ArrowRight, Zap, Brain } from 'lucide-react';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function LandingPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authAPI.sendOTP(email);
      setStep('otp');
      toast.success('OTP sent to your email!');
    } catch (error) {
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await authAPI.verifyOTP(email, otp);
      setAuth(data.user, data.token);
      
      // Clear onboarding for new login
      localStorage.removeItem('onboarding_completed');
      
      // Redirect based on role
      const roleRoutes: Record<string, string> = {
        STUDENT: '/student/discover',
        ALUMNI: '/alumni/dashboard',
        EMPLOYER: '/employer/verify',
        ADMIN: '/admin/dashboard',
      };
      router.push(roleRoutes[data.user.role] || '/');
    } catch (error) {
      toast.error('Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: string) => {
    try {
      const { data } = await authAPI.demoLogin(role);
      setAuth(data.user, data.token);
      
      // Clear onboarding for demo login (to show the flow)
      if (role === 'STUDENT') {
        localStorage.removeItem('onboarding_completed');
      }
      
      const roleRoutes: Record<string, string> = {
        STUDENT: '/student/discover',
        ALUMNI: '/alumni/dashboard',
        EMPLOYER: '/employer/verify',
        ADMIN: '/admin/dashboard',
      };
      router.push(roleRoutes[role] || '/');
    } catch (error) {
      toast.error('Demo login failed');
    }
  };

  return (
    <>
      <Head>
        <title>ReferChain - AI-Powered Student-Alumni Referral Platform</title>
        <meta name="description" content="Connect with verified alumni using Google Gemini AI. Get intelligent matches, build your credibility, and receive cryptographically-verified referrals." />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        {/* Header */}
        <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Brain className="text-white" size={24} />
                </div>
                <span className="text-2xl font-bold text-gray-900">ReferChain</span>
                <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
                  AI-Powered
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleDemoLogin('STUDENT')} className="btn-ghost btn-sm">
                  Try Demo
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left Column */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 text-sm font-medium mb-6">
                  <Brain size={16} className="mr-2" />
                  Powered by Google Gemini 2.0 Flash
                </div>
                
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                  Get referred by{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                    AI-matched alumni
                  </span>
                </h1>
                
                <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                  Upload your profile, get an instant credibility score, and connect with the most compatible alumni using real ML-powered semantic matching.
                </p>

                {/* New Features */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Brain size={16} className="text-purple-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">AI Credibility Score</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Zap size={16} className="text-blue-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">Smart Matching</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                      <Shield size={16} className="text-pink-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">Verified Referrals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle size={16} className="text-green-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">Instant Analysis</span>
                  </div>
                </div>

                {/* CTA */}
                <div className="space-y-4">
                  <button
                    onClick={() => handleDemoLogin('STUDENT')}
                    className="btn-primary btn-lg w-full sm:w-auto flex items-center justify-center gap-2"
                  >
                    <Brain size={20} />
                    Start AI Matching
                    <ArrowRight size={20} />
                  </button>
                  <p className="text-sm text-gray-500">
                    ✨ Get your credibility score in seconds • No credit card required
                  </p>
                </div>
              </motion.div>

              {/* Right Column - Illustration */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="hidden lg:block"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-blue-400 rounded-3xl blur-3xl opacity-20" />
                  <img
                    src="https://opendoodles.s3-us-west-1.amazonaws.com/messy.svg"
                    alt="AI-powered matching"
                    className="relative w-full h-auto animate-float"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* How It Works - Updated */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">How ReferChain Works</h2>
              <p className="text-xl text-gray-600">AI-powered matching in 3 simple steps</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Brain,
                  title: 'Build Your Profile',
                  description: 'Upload resume, add projects, connect GitHub. Our Gemini AI analyzes everything and gives you a credibility score (0-100) with actionable insights.',
                  color: 'purple',
                },
                {
                  icon: Zap,
                  title: 'Get AI Matches',
                  description: 'Using semantic embeddings and ML, we find alumni who truly match your skills, interests, and career goals. See exactly why each match is recommended.',
                  color: 'blue',
                },
                {
                  icon: Shield,
                  title: 'Verified Referrals',
                  description: 'Connect with top matches for mentorship. Receive cryptographically-signed referral tokens that employers can verify instantly.',
                  color: 'pink',
                },
              ].map((step, index) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="card text-center hover:shadow-lg transition-shadow">
                    <div className={`w-16 h-16 bg-gradient-to-r from-${step.color}-100 to-${step.color}-200 rounded-full flex items-center justify-center mx-auto mb-4`}>
                      <step.icon className={`text-${step.color}-600`} size={32} />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                    <p className="text-gray-600 text-sm">{step.description}</p>
                  </div>
                  {index < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                      <ArrowRight className="text-gray-300" size={32} />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
            <Brain size={48} className="mx-auto mb-6 opacity-90" />
            <h2 className="text-4xl font-bold mb-6">
              Ready for AI-Powered Matching?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Get your credibility score and connect with perfect-match alumni in minutes
            </p>
            <button
              onClick={() => handleDemoLogin('STUDENT')}
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:shadow-xl transition-shadow flex items-center gap-3 mx-auto"
            >
              Start AI Analysis
              <ArrowRight size={24} />
            </button>
            <p className="text-sm text-blue-100 mt-4">
              ✨ Powered by Google Gemini 2.0 Flash • Free to start
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
