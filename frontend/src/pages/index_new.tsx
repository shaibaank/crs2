import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, TrendingUp, Users, Sparkles } from 'lucide-react';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'hot-toast';

export default function LandingPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const handleDemoLogin = async (role: string) => {
    try {
      const { data } = await authAPI.demoLogin(role);
      setAuth(data.user, data.token);
      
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
      toast.error('Login failed');
    }
  };

  return (
    <>
      <Head>
        <title>ReferChain - Your Story, Their Network</title>
        <meta name="description" content="Transform your potential into opportunity through AI-powered alumni connections" />
      </Head>

      <div className="min-h-screen bg-[#fdfcfa]">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center overflow-hidden">
          {/* Content - Left Side */}
          <div className="relative z-10 max-w-7xl mx-auto px-8 lg:px-16 py-20 grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              {/* Punchline */}
              <div className="space-y-6">
                <div className="inline-block px-4 py-2 bg-[#f5e6d3] border-2 border-[#d4c4a8] text-[#8b6f47] text-sm font-medium">
                  AI-POWERED CONNECTIONS
                </div>
                
                <h1 className="punchline text-5xl lg:text-6xl text-[#4d4030] leading-tight">
                  YOUR STORY,
                  <br />
                  THEIR NETWORK
                </h1>
                
                <p className="text-xl text-[#6b5840] leading-relaxed max-w-lg">
                  Transform your potential into opportunity. Connect with verified alumni who've walked your path, powered by intelligent matching that understands your unique journey.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => handleDemoLogin('STUDENT')}
                  className="btn-primary btn-lg group"
                >
                  Start Your Journey
                  <ArrowRight className="inline ml-2 group-hover:translate-x-1 transition-transform" size={20} />
                </button>
                <button
                  onClick={() => handleDemoLogin('ALUMNI')}
                  className="btn-outline btn-lg"
                >
                  I'm an Alumni
                </button>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t-2 border-[#e6d9c6]">
                <div>
                  <div className="text-3xl font-bold text-[#8b6f47]">30+</div>
                  <div className="text-sm text-[#6b5840]">Alumni Mentors</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#8b6f47]">AI</div>
                  <div className="text-sm text-[#6b5840]">Smart Matching</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#8b6f47]">100%</div>
                  <div className="text-sm text-[#6b5840]">Verified</div>
                </div>
              </div>
            </motion.div>

            {/* Illustration - Right Side */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative w-full h-[600px]">
                {/* Open Doodles Style Illustration */}
                <img 
                  src="https://assets.opendoodles.s3-eu-west-1.amazonaws.com/messy.svg"
                  alt="Student connecting with mentors"
                  className="w-full h-full object-contain animate-float"
                />
                
                {/* Floating Elements */}
                <motion.div
                  animate={{ y: [0, -20, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute top-20 right-10 bg-white border-2 border-[#e6d9c6] p-4 shadow-lg"
                >
                  <Sparkles className="text-[#d4956c]" size={32} />
                </motion.div>
                
                <motion.div
                  animate={{ y: [0, 20, 0] }}
                  transition={{ duration: 3, delay: 0.5, repeat: Infinity }}
                  className="absolute bottom-20 left-10 bg-[#f5e6d3] border-2 border-[#d4c4a8] p-4 shadow-lg"
                >
                  <TrendingUp className="text-[#8b6f47]" size={32} />
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Decorative Background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-[#f5e6d3] opacity-20 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-[#d4c4a8] opacity-20 blur-3xl"></div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 bg-[#f8f5f0]">
          <div className="max-w-7xl mx-auto px-8 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="punchline text-4xl text-[#4d4030] mb-4">
                THREE SIMPLE STEPS
              </h2>
              <p className="text-lg text-[#6b5840]">
                From your story to their network in minutes
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Share Your Story',
                  description: 'Upload your resume or tell us about your skills, projects, and aspirations. Our AI understands your unique journey.',
                  icon: Users,
                },
                {
                  step: '02',
                  title: 'Get Matched',
                  description: 'Our AI analyzes your profile and matches you with alumni whose expertise aligns with your goals.',
                  icon: Sparkles,
                },
                {
                  step: '03',
                  title: 'Build Connections',
                  description: 'Request mentorship, get referrals, and access opportunities through your personalized network.',
                  icon: TrendingUp,
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2 }}
                  className="card-square hover:shadow-lg transition-all duration-300"
                >
                  <div className="text-6xl font-bold text-[#e6d9c6] mb-4">{item.step}</div>
                  <item.icon className="text-[#8b6f47] mb-4" size={40} />
                  <h3 className="text-xl font-bold text-[#4d4030] mb-3">{item.title}</h3>
                  <p className="text-[#6b5840] leading-relaxed">{item.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-8 lg:px-16">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-block px-4 py-2 bg-[#d4f4dd] border-2 border-[#a8d5b5] text-[#2f7a44] text-sm font-medium mb-6">
                  VERIFIED & SECURE
                </div>
                <h2 className="punchline text-4xl text-[#4d4030] mb-6">
                  BUILT ON TRUST
                </h2>
                <p className="text-lg text-[#6b5840] mb-6 leading-relaxed">
                  Every connection on ReferChain is verified. Our credibility scoring system ensures quality matches, while cryptographic signatures guarantee authentic referrals.
                </p>
                <ul className="space-y-4">
                  {[
                    'AI-powered credibility assessment',
                    'Verified alumni profiles',
                    'Secure, signed referral tokens',
                    'Trust score tracking',
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-[#d4f4dd] border-2 border-[#a8d5b5] flex items-center justify-center">
                        <div className="w-2 h-2 bg-[#2f7a44]"></div>
                      </div>
                      <span className="text-[#4d4030]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative h-96">
                <img 
                  src="https://assets.opendoodles.s3-eu-west-1.amazonaws.com/feeling-proud.svg"
                  alt="Trust and verification"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-[#8b6f47]">
          <div className="max-w-4xl mx-auto px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="punchline text-4xl text-white mb-6">
                READY TO BEGIN?
              </h2>
              <p className="text-xl text-[#f5e6d3] mb-8">
                Join hundreds of students connecting with alumni mentors
              </p>
              <button
                onClick={() => handleDemoLogin('STUDENT')}
                className="bg-white text-[#8b6f47] px-8 py-4 text-lg font-medium hover:bg-[#f8f5f0] transition-colors shadow-lg"
              >
                Start Your Journey →
              </button>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
}




