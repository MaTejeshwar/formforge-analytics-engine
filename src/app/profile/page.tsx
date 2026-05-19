'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User as UserIcon, Mail, Shield, Calendar, Award, Database } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { FullPageLoader } from '@/components/Loader';

export default function ProfilePage() {
  const router = useRouter();
  const { user, forms, isAuthenticated, isAuthLoading } = useAppStore();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  if (isAuthLoading || !user) {
    return <FullPageLoader />;
  }

  const creationDate = new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 flex-grow text-left">
      <div>
        <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Account Overview</span>
        <h1 className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white mt-1">Profile Info</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-1">
          Review your account role credentials, subscription state, and system privileges.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column Profile Summary card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-1 p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex flex-col items-center justify-center text-center space-y-4 shadow-sm"
        >
          <div className="h-20 w-20 rounded-full bg-indigo-500/10 text-indigo-650 flex items-center justify-center shadow-inner relative group overflow-hidden">
            <UserIcon className="h-10 w-10 text-indigo-500" />
            <div className="absolute inset-0 bg-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div>
            <h2 className="text-lg font-heading font-bold text-slate-900 dark:text-white">{user.name}</h2>
            <span className="inline-block mt-1 text-[10px] font-bold text-indigo-500 uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded-full">
              {user.role}
            </span>
          </div>
        </motion.div>

        {/* Right Column Details card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
        >
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Identity Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-indigo-400" />
                Email Address
              </span>
              <p className="font-semibold text-slate-850 dark:text-slate-200">{user.email}</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-indigo-400" />
                Account Status
              </span>
              <p className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                Active Verified
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-indigo-400" />
                Member Since
              </span>
              <p className="font-semibold text-slate-850 dark:text-slate-200">{creationDate}</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                <Award className="h-4 w-4 text-indigo-400" />
                Active Forms Count
              </span>
              <p className="font-semibold text-slate-850 dark:text-slate-200">{forms.length} Created</p>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-850 pt-4 flex gap-3 text-xs text-slate-450 items-center">
            <Database className="h-4 w-4 text-indigo-500" />
            <span>Assigned unique token signature for cookies: <code className="text-indigo-400 font-mono">JWT-HS256</code></span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
