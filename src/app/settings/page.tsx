'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, ShieldAlert, RefreshCw, Check } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useToastStore } from '@/lib/toastStore';
import { FullPageLoader } from '@/components/Loader';

export default function SettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAuthLoading } = useAppStore();
  const { showToast } = useToastStore();

  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  const handleReSeed = async () => {
    if (!confirm('Warning: This will clear all existing responses and restore default assessments. Proceed?')) {
      return;
    }
    setSeeding(true);
    try {
      const res = await fetch('/api/seed');
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Database reset and seed finished!', 'success');
      } else {
        showToast(data.error || 'Failed to seed database', 'error');
      }
    } catch {
      showToast('Network error during seeding', 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (isAuthLoading || !user) {
    return <FullPageLoader />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 flex-grow text-left">
      <div>
        <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Configuration Panel</span>
        <h1 className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white mt-1 flex items-center gap-2">
          <SettingsIcon className="h-7 w-7 text-indigo-500" />
          Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-1">
          Adjust subscription preferences, customize local layouts, and refresh data indexes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Core preferences Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
        >
          <div className="space-y-1">
            <h3 className="text-lg font-heading font-bold text-slate-900 dark:text-white">Visual Layout Preferences</h3>
            <p className="text-xs text-slate-400 font-light">Dark mode and glassmorphism styling are enabled dynamically based on page configs.</p>
          </div>
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">System Theme Auto-Sync</div>
              <div className="text-xs text-slate-400">Match form style with individual builder settings automatically.</div>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-1 rounded-full">
              <Check className="h-3 w-3" /> Enabled
            </span>
          </div>
        </motion.div>

        {/* Database administration Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-3xl border border-rose-500/25 bg-rose-50/5 dark:bg-rose-950/5 shadow-sm space-y-6"
        >
          <div className="space-y-1">
            <h3 className="text-lg font-heading font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" />
              Developer Administration Controls
            </h3>
            <p className="text-xs text-slate-400 font-light">Dangerous operations. Reset and seed mock entries at any time.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-rose-500/10 bg-rose-500/5">
            <div className="space-y-0.5 text-left max-w-lg">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Repopulate Mock Submissions</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-light">
                Clears all custom assessments and seeds 3 default questionnaires (midterm feedbacks) with 14 student responses spread over the last 14 days.
              </div>
            </div>
            <button
              onClick={handleReSeed}
              disabled={seeding}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-rose-500/15"
            >
              {seeding ? (
                <>
                  <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
                  Resetting...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Reset Database Seed
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
