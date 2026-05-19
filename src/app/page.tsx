'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  FormInput, Sparkles, BarChart3, Shield, ArrowRight, Play, Check, Database, Code2, Users
} from 'lucide-react';
import { useToastStore } from '@/lib/toastStore';
import { useAppStore } from '@/lib/store';

export default function LandingPage() {
  const router = useRouter();
  const { showToast } = useToastStore();
  const { setAuth } = useAppStore();
  const [seeding, setSeeding] = useState(false);
  const [seeded, setSeeded] = useState(false);

  const handleQuickSeed = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed');
      const data = await res.json();
      if (res.ok && data.success) {
        setSeeded(true);
        showToast('Database seeded with premium sample data!', 'success');
        
        // Auto-login as the demo instructor to showcase the dashboard instantly!
        const loginRes = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'instructor@formforge.com',
            password: 'password123',
          }),
        });
        const loginData = await loginRes.json();
        if (loginRes.ok && loginData.success) {
          setAuth(loginData.user, loginData.token);
          showToast('Automatically logged in as Demo Instructor!', 'success');
          router.push('/dashboard');
        }
      } else {
        showToast(data.error || 'Failed to seed database', 'error');
      }
    } catch {
      showToast('Network error during seeding', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  } as const;

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100, damping: 15 }
    }
  } as const;

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#070b13] bg-grid-pattern overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px] pointer-events-none animate-pulse-glow" style={{ animationDelay: '-4s' }}></div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-32 md:pb-24 relative z-10">
        <motion.div 
          className="text-center space-y-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-800/40 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            Empowering Modern Instructors
          </motion.div>

          {/* Heading */}
          <motion.h1 
            variants={itemVariants}
            className="text-4xl sm:text-6xl md:text-7xl font-heading font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.1]"
          >
            Forge Dynamic Forms.{' '}
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Extract Pure Insight.
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p 
            variants={itemVariants}
            className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-light leading-relaxed"
          >
            A code-free feedback engine equipped with schema-flexible data collections, real-time analytics, and automatic text sentiment mapping.
          </motion.p>

          {/* CTAs */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link
              href="/login?tab=register"
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 group transition-all duration-200 hover:translate-y-[-2px]"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <button
              onClick={handleQuickSeed}
              disabled={seeding}
              className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-semibold border flex items-center justify-center gap-2 transition-all duration-200 hover:translate-y-[-2px] ${
                seeded 
                  ? 'border-emerald-500/30 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200'
              }`}
            >
              {seeding ? (
                <>
                  <div className="h-4 w-4 border-2 border-indigo-500 border-t-transparent animate-spin rounded-full"></div>
                  Seeding Demo...
                </>
              ) : seeded ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" />
                  Database Seeded!
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current text-indigo-500" />
                  Launch One-Click Demo
                </>
              )}
            </button>
          </motion.div>

          {/* Login hint if seeded */}
          {seeded && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium"
            >
              Demo accounts created! Redirecting you to the dashboard...
            </motion.p>
          )}
        </motion.div>
      </div>

      {/* Feature Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10 border-t border-slate-200/50 dark:border-slate-800/50">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-slate-900 dark:text-white">
            Designed for Modern Educational Analytics
          </h2>
          <p className="text-slate-600 dark:text-slate-400 font-light">
            Engineered to streamline assessment design and maximize responses through responsive layouts and instant insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <motion.div 
            whileHover={{ y: -8 }}
            className="p-8 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex flex-col gap-4 text-left"
          >
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <FormInput className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-heading font-bold text-slate-900 dark:text-white">
              Dynamic Builder
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light">
              Add rating scales, sliders, select boxes, and text areas. Set up dynamic visibility logic depending on student answers without writing code.
            </p>
          </motion.div>

          {/* Card 2 */}
          <motion.div 
            whileHover={{ y: -8 }}
            className="p-8 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex flex-col gap-4 text-left"
          >
            <div className="h-12 w-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-heading font-bold text-slate-900 dark:text-white">
              Sentiment Summary
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light">
              Text answers are processed through a real-time sentiment scoring dictionary, classifying student feedback as positive, negative, or neutral.
            </p>
          </motion.div>

          {/* Card 3 */}
          <motion.div 
            whileHover={{ y: -8 }}
            className="p-8 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex flex-col gap-4 text-left"
          >
            <div className="h-12 w-12 rounded-2xl bg-pink-500/10 flex items-center justify-center text-pink-600 dark:text-pink-400">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-heading font-bold text-slate-900 dark:text-white">
              Analytical Dashboard
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light">
              Visualize response counts, study hours distributions, quality ratings, and daily trends using high-fidelity interactive charts.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Tech Stack Tech-Specs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 relative z-10 border-t border-slate-200/50 dark:border-slate-800/50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <h2 className="text-3xl font-heading font-bold text-slate-900 dark:text-white">
              A Production-Grade Architectural Foundation
            </h2>
            <p className="text-slate-600 dark:text-slate-400 font-light leading-relaxed">
              FormForge is built using a unified full-stack architecture that combines flexible data storage with secure sessions.
            </p>
            <ul className="space-y-3 font-light text-slate-600 dark:text-slate-400 text-sm">
              <li className="flex items-center gap-2.5">
                <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <Check className="h-3 w-3" />
                </div>
                <span>Next.js 15 App Router & API Route Handlers</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <Check className="h-3 w-3" />
                </div>
                <span>MongoDB & Mongoose Schema-Flexible Storage</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <Check className="h-3 w-3" />
                </div>
                <span>JWT Authentication via Secure Cookies</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <Check className="h-3 w-3" />
                </div>
                <span>Interactive Recharts Dashboard Aggregates</span>
              </li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/30 bg-white/40 dark:bg-slate-900/40 text-left space-y-2">
              <Code2 className="h-6 w-6 text-indigo-500" />
              <h4 className="font-heading font-semibold text-slate-900 dark:text-white">Next.js 15</h4>
              <p className="text-xs text-slate-500 font-light">Server components, routing, fast page builds.</p>
            </div>
            <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/30 bg-white/40 dark:bg-slate-900/40 text-left space-y-2">
              <Database className="h-6 w-6 text-purple-500" />
              <h4 className="font-heading font-semibold text-slate-900 dark:text-white">MongoDB</h4>
              <p className="text-xs text-slate-500 font-light">Flexible document models supporting dynamic field mappings.</p>
            </div>
            <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/30 bg-white/40 dark:bg-slate-900/40 text-left space-y-2">
              <Shield className="h-6 w-6 text-pink-500" />
              <h4 className="font-heading font-semibold text-slate-900 dark:text-white">JWT Auth</h4>
              <p className="text-xs text-slate-500 font-light">Secure token exchanges via HttpOnly cookies.</p>
            </div>
            <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/30 bg-white/40 dark:bg-slate-900/40 text-left space-y-2">
              <Users className="h-6 w-6 text-emerald-500" />
              <h4 className="font-heading font-semibold text-slate-900 dark:text-white">Zustand</h4>
              <p className="text-xs text-slate-500 font-light">Lightweight centralized state for real-time reactivity.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 py-12 border-t border-slate-200/50 dark:border-slate-800/50 text-center text-xs text-slate-500 dark:text-slate-400 font-light">
        <p>© 2026 FormForge Analytics Engine. All rights reserved. Designed with premium UX.</p>
      </footer>
    </div>
  );
}
