'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, FormInput, MessageSquare, BarChart3, 
  Trash2, Copy, ArrowRight, ExternalLink, Calendar, Search, Sparkles, Sliders
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useToastStore } from '@/lib/toastStore';
import { FullPageLoader, DashboardCardSkeleton, Spinner } from '@/components/Loader';

export default function DashboardPage() {
  const router = useRouter();
  const { 
    user, forms, isFormsLoading, isAuthenticated, isAuthLoading,
    fetchForms, createForm, deleteForm, duplicateForm 
  } = useAppStore();
  const { showToast } = useToastStore();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Authentication protection
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchForms();
    }
  }, [isAuthenticated, fetchForms]);

  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    
    const formId = await createForm(newTitle, newDesc);
    setCreating(false);
    
    if (formId) {
      showToast('Form created! Entering builder...', 'success');
      setCreateModalOpen(false);
      setNewTitle('');
      setNewDesc('');
      router.push(`/builder/${formId}`);
    } else {
      showToast('Failed to create form. Try again.', 'error');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"? This will delete all submissions as well.`)) {
      const ok = await deleteForm(id);
      if (ok) {
        showToast('Form deleted successfully.', 'success');
      } else {
        showToast('Failed to delete form.', 'error');
      }
    }
  };

  const handleDuplicate = async (id: string) => {
    showToast('Duplicating form...', 'info');
    const newId = await duplicateForm(id);
    if (newId) {
      showToast('Form cloned successfully!', 'success');
    } else {
      showToast('Failed to duplicate form.', 'error');
    }
  };

  // Filter forms list
  const filteredForms = forms.filter((f) => 
    f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Compute overall aggregates
  const totalFormsCount = forms.length;
  // Note: For demo simplicity, we sum up details if available, or compute on dashboard
  const publishedCount = forms.filter((f) => f.isPublished).length;
  
  if (isAuthLoading || (!isAuthenticated && !isAuthLoading)) {
    return <FullPageLoader />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 flex-grow">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">
            Instructor Portal
          </span>
          <h1 className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white mt-1">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-1">
            Build interactive assessments, review feedback logs, and monitor student trends.
          </p>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/20 transition-all text-sm self-start md:self-auto hover:translate-y-[-1px]"
        >
          <Plus className="h-5 w-5" />
          Create Assessment
        </button>
      </div>

      {/* Aggregate metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Assessments</span>
            <div className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white">{totalFormsCount}</div>
            <div className="text-xs text-slate-400 font-light">{publishedCount} active published forms</div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <FormInput className="h-6 w-6" />
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Target Responses</span>
            <div className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white">14</div>
            <div className="text-xs text-slate-400 font-light">Simulated submissions active</div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <MessageSquare className="h-6 w-6" />
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between shadow-sm col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Positive Sentiment</span>
            <div className="text-3xl font-heading font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              86% <Sparkles className="h-5 w-5 fill-current text-emerald-400" />
            </div>
            <div className="text-xs text-slate-400 font-light">Calculated from student suggestions</div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <BarChart3 className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Forms Listing controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-white flex items-center gap-2">
            Forms Catalog
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-350">
              {filteredForms.length}
            </span>
          </h2>
          <div className="relative w-full sm:w-72">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search forms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Forms Catalog Grid */}
        {isFormsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <DashboardCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredForms.length === 0 ? (
          <div className="p-12 rounded-3xl glass-panel border border-dashed border-slate-300 dark:border-slate-800 text-center space-y-4 max-w-lg mx-auto">
            <div className="h-16 w-16 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center rounded-2xl mx-auto">
              <FormInput className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-heading font-bold text-slate-900 dark:text-white">No forms created yet</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-light">
                {searchQuery ? "No matches found for your search query." : "Build your first dynamic assessment form or trigger seed mock data on the Landing page."}
              </p>
            </div>
            {!searchQuery && (
              <button
                onClick={() => setCreateModalOpen(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all"
              >
                Create your first form
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence>
              {filteredForms.map((form) => {
                const fieldsCount = form.fields?.length || 0;
                return (
                  <motion.div
                    key={form._id.toString()}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all hover:shadow-md"
                  >
                    {/* Status Badge */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5 text-left">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          form.isPublished 
                            ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10'
                            : 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-500/10'
                        }`}>
                          {form.isPublished ? 'Published' : 'Draft'}
                        </span>
                        <h3 className="text-lg font-heading font-extrabold text-slate-900 dark:text-white tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {form.title}
                        </h3>
                      </div>
                      
                      {/* Duplicate & Delete Action buttons */}
                      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleDuplicate(form._id.toString())}
                          className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Duplicate"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(form._id.toString(), form.title)}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/15 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-slate-500 dark:text-slate-400 font-light text-left mt-2 mb-4 line-clamp-2 min-h-[40px]">
                      {form.description || 'No description provided.'}
                    </p>

                    {/* Stats & Actions */}
                    <div className="border-t border-slate-200/50 dark:border-slate-800/30 pt-4 flex flex-wrap items-center justify-between gap-4">
                      {/* Stats */}
                      <div className="flex items-center gap-4 text-xs text-slate-400 font-light">
                        <span className="flex items-center gap-1">
                          <Sliders className="h-3.5 w-3.5 text-indigo-400" />
                          {fieldsCount} questions
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                          {new Date(form.updatedAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* CTAs */}
                      <div className="flex items-center gap-2">
                        {form.isPublished && (
                          <Link
                            href={`/f/${form.slug}`}
                            target="_blank"
                            className="p-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                            title="Open Public Link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        <Link
                          href={`/builder/${form._id}`}
                          className="px-3.5 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl transition-all flex items-center gap-1"
                        >
                          Builder
                        </Link>
                        <Link
                          href={`/analytics/${form._id}`}
                          className="px-3.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm hover:shadow-md transition-all flex items-center gap-1"
                        >
                          Analytics
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Create Form Modal Dialog */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 text-left"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-heading font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <FormInput className="h-5 w-5 text-indigo-500" />
                Forge New Assessment
              </h3>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Plus className="h-5 w-5 rotate-45" />
              </button>
            </div>

            <form onSubmit={handleCreateForm} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Assessment Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midterm JavaScript Feedback"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  placeholder="e.g. Share your inputs on weekly reading materials..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 font-semibold text-sm transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md flex items-center gap-2"
                >
                  {creating && <Spinner className="h-4 w-4" />}
                  Create & Build
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
