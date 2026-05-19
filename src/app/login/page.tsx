'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Lock, User as UserIcon, ShieldAlert } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useToastStore } from '@/lib/toastStore';
import { Spinner } from '@/components/Loader';

// Next.js requires useSearchParams to be wrapped in a Suspense boundary for build optimization.
export default function AuthPageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="h-10 w-10 border-2 border-indigo-500 border-t-transparent animate-spin rounded-full"></div>
      </div>
    }>
      <AuthPage />
    </Suspense>
  );
}

function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth, isAuthenticated } = useAppStore();
  const { showToast } = useToastStore();

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'instructor' | 'student'>('instructor');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync tab from URL search params if present (e.g. ?tab=register)
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'register') {
      setIsLogin(false);
    } else {
      setIsLogin(true);
    }
  }, [searchParams]);

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (!email || !password || (!isLogin && !name)) {
      setError('Please fill in all required fields.');
      setSubmitting(false);
      return;
    }

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin 
      ? { email, password }
      : { name, email, password, role };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setAuth(data.user, data.token);
        showToast(
          isLogin ? `Welcome back, ${data.user.name}!` : 'Account created successfully!',
          'success'
        );
        router.push('/dashboard');
      } else {
        setError(data.error || 'Authentication failed. Please verify credentials.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setIsLogin(true);
    showToast('Demo credentials loaded!', 'info');
  };

  return (
    <div className="relative min-h-[90vh] bg-slate-50 dark:bg-[#070b13] bg-grid-pattern flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Orbs */}
      <div className="absolute top-[20%] left-[20%] w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[20%] w-[350px] h-[350px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8 space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
              F
            </div>
            <span className="font-heading font-bold text-lg text-slate-900 dark:text-white">FormForge</span>
          </Link>
          <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-slate-900 dark:text-white">
            {isLogin ? 'Sign in to FormForge' : 'Create your account'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {isLogin ? 'Sign up free' : 'Sign in here'}
            </button>
          </p>
        </div>

        {/* Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/30 shadow-xl space-y-6"
        >
          {error && (
            <div className="flex items-center gap-3 p-4 rounded-xl border border-rose-500/20 bg-rose-50/10 text-rose-600 dark:text-rose-400 text-sm">
              <ShieldAlert className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            {/* Name Field (Register Only) */}
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <UserIcon className="h-5 w-5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. John Doe"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="instructor@formforge.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                />
              </div>
            </div>

            {/* Role Switcher (Register Only) */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Choose Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('instructor')}
                    className={`py-3 rounded-xl border font-semibold text-sm transition-all ${
                      role === 'instructor'
                        ? 'border-indigo-500 bg-indigo-50/10 text-indigo-600 dark:text-indigo-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Instructor
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-3 rounded-xl border font-semibold text-sm transition-all ${
                      role === 'student'
                        ? 'border-indigo-500 bg-indigo-50/10 text-indigo-600 dark:text-indigo-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Student/User
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all"
            >
              {submitting ? (
                <>
                  <Spinner className="h-4 w-4 text-white" />
                  Authenticating...
                </>
              ) : (
                isLogin ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-4 text-center space-y-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider bg-indigo-55/10 px-2 py-0.5 rounded-full">
              <Sparkles className="h-3 w-3" />
              Demo Credentials Shortcuts
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => fillDemoCredentials('instructor@formforge.com')}
                className="p-2 border border-slate-200 dark:border-slate-850 hover:border-indigo-500/35 bg-white/20 dark:bg-slate-900/20 text-left rounded-xl transition-all"
              >
                <div className="font-semibold text-slate-800 dark:text-slate-200">Instructor</div>
                <div className="text-[10px] text-slate-500 truncate">instructor@formforge.com</div>
              </button>
              <button
                onClick={() => fillDemoCredentials('student@formforge.com')}
                className="p-2 border border-slate-200 dark:border-slate-850 hover:border-indigo-500/35 bg-white/20 dark:bg-slate-900/20 text-left rounded-xl transition-all"
              >
                <div className="font-semibold text-slate-800 dark:text-slate-200">Student</div>
                <div className="text-[10px] text-slate-500 truncate">student@formforge.com</div>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
