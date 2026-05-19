'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, ShieldAlert, Star, Send, RotateCcw
} from 'lucide-react';
import { FullPageLoader } from '@/components/Loader';
import { useToastStore } from '@/lib/toastStore';
import { IForm, IFormField } from '@/lib/models/Form';

export default function PublicFormWrapper({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  return <PublicFormPage slug={slug} />;
}

function PublicFormPage({ slug }: { slug: string }) {
  const router = useRouter();
  const { showToast } = useToastStore();
  
  const [form, setForm] = useState<Partial<IForm> | null>(null);
  const [fetching, setFetching] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Submission States
  const [answers, setAnswers] = useState<Record<string, string | number | string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Load Form configurations
  useEffect(() => {
    async function getForm() {
      setFetching(true);
      setErrorMsg(null);
      
      const savedToken = localStorage.getItem('token');
      // Instructors might pass ?preview=true to view unpublished forms
      const isPreview = typeof window !== 'undefined' && window.location.search.includes('preview=true');
      const url = `/api/forms/public/${slug}${isPreview ? '?preview=true' : ''}`;
      
      try {
        const res = await fetch(url, {
          headers: savedToken ? { Authorization: `Bearer ${savedToken}` } : {},
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setForm(data.form);
        } else {
          setErrorMsg(data.error || 'This form is not accessible.');
        }
      } catch {
        setErrorMsg('Network error retrieving form details.');
      } finally {
        setFetching(false);
      }
    }
    getForm();
  }, [slug]);

  // Answer handler
  const handleAnswerChange = (fieldId: string, value: string | number | string[]) => {
    setAnswers((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  // Evaluate if a field should be visible based on conditional logic
  const checkFieldVisibility = (field: IFormField): boolean => {
    if (!field.showIf || !field.showIf.fieldId) {
      return true;
    }

    const triggerId = field.showIf.fieldId;
    const expectedVal = field.showIf.value;
    const currentVal = answers[triggerId];

    // If answer matches, display
    if (currentVal !== undefined && currentVal !== null) {
      return currentVal.toString() === expectedVal.toString();
    }

    return false;
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Filter visible fields to run validations on
    const visibleFields = form?.fields?.filter(checkFieldVisibility) || [];
    
    // Validate required fields
    for (const field of visibleFields) {
      const val = answers[field.id];
      const isMissing = val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0);
      
      if (field.required && isMissing) {
        showToast(`The question "${field.label}" is required.`, 'error');
        setIsSubmitting(false);
        return;
      }
    }

    // Submit payload
    try {
      const res = await fetch(`/api/forms/public/${slug}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitted(true);
        // Celebration!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        showToast('Response submitted successfully!', 'success');
      } else {
        showToast(data.error || 'Failed to submit response', 'error');
      }
    } catch {
      showToast('Network error submitting feedback', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (fetching) {
    return <FullPageLoader />;
  }

  // Handle access error page
  if (errorMsg) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-6"
        >
          <div className="h-16 w-16 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-heading font-extrabold text-slate-900 dark:text-white">Access Restricted</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
              {errorMsg}
            </p>
          </div>
          <button
            onClick={() => router.push('/')}
            className="w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-sm transition-all"
          >
            Return to Homepage
          </button>
        </motion.div>
      </div>
    );
  }

  if (!form) return null;

  // Set Theme styling classes
  let bgThemeClass = 'bg-slate-50 dark:bg-[#070b13] bg-grid-pattern text-slate-900 dark:text-white';
  if (form.theme === 'midnight_neon') {
    bgThemeClass = 'midnight-neon-theme min-h-screen bg-[#03000a] text-[#f1edfa]';
  } else if (form.theme === 'dark') {
    bgThemeClass = 'dark min-h-screen bg-[#0a0f1d] text-white';
  } else if (form.theme === 'light') {
    bgThemeClass = 'min-h-screen bg-slate-50 text-slate-900';
  }

  // Success view
  if (submitted) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${bgThemeClass}`}>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 rounded-3xl glass-panel border border-slate-200/40 shadow-2xl text-center space-y-6"
        >
          <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-heading font-extrabold text-slate-900 dark:text-white">Submission Successful!</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
              Thank you for sharing your feedback. Your responses have been processed and indexed in the analytics engine.
            </p>
          </div>
          <button
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
            className="w-full py-3 bg-indigo-650 hover:bg-indigo-750 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-500/10"
          >
            <RotateCcw className="h-4 w-4" />
            Submit Another Response
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-16 px-4 flex justify-center ${bgThemeClass}`}>
      <div className="w-full max-w-2xl text-left space-y-6 relative">
        {/* Banner Details */}
        <div className="p-8 rounded-3xl glass-panel border border-slate-250/20 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-extrabold text-xs">
              F
            </div>
            <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">FormForge Engine</span>
          </div>
          <h1 className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white leading-tight">
            {form.title}
          </h1>
          {form.description && (
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
              {form.description}
            </p>
          )}
        </div>

        {/* Questions Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {form.fields?.map((field, idx) => {
            const isVisible = checkFieldVisibility(field);

            return (
              <AnimatePresence key={field.id}>
                {isVisible && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: 10 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="p-6 rounded-2xl glass-panel border border-slate-250/15 shadow-sm space-y-4 overflow-hidden"
                  >
                    <label className="block text-sm font-bold text-slate-800 dark:text-slate-200">
                      {idx + 1}. {field.label} {field.required && <span className="text-rose-500">*</span>}
                    </label>

                    {/* Short text input */}
                    {field.type === 'short_text' && (
                      <input
                        type="text"
                        required={field.required}
                        value={answers[field.id] || ''}
                        onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                        placeholder={field.placeholder || 'Type your answer here...'}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    )}

                    {/* Long text input */}
                    {field.type === 'long_text' && (
                      <textarea
                        required={field.required}
                        value={answers[field.id] || ''}
                        onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                        placeholder={field.placeholder || 'Type your answer here...'}
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                      />
                    )}

                    {/* Multiple choice (radio) */}
                    {field.type === 'multiple_choice' && (
                      <div className="space-y-2 text-left">
                        {field.options?.map((opt, oIdx) => (
                          <label key={oIdx} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-350 cursor-pointer">
                            <input
                              type="radio"
                              name={field.id}
                              required={field.required && !answers[field.id]}
                              checked={answers[field.id] === opt}
                              onChange={() => handleAnswerChange(field.id, opt)}
                              className="h-4 w-4 text-indigo-650 focus:ring-0"
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    )}

                    {/* Multi select (checkbox) */}
                    {field.type === 'multi_select' && (
                      <div className="space-y-2 text-left">
                        {field.options?.map((opt, oIdx) => {
                          const currentSelection = Array.isArray(answers[field.id]) ? (answers[field.id] as string[]) : [];
                          const isChecked = currentSelection.includes(opt);

                          return (
                            <label key={oIdx} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-350 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  let nextSelection = [...currentSelection];
                                  if (e.target.checked) {
                                    nextSelection.push(opt);
                                  } else {
                                    nextSelection = nextSelection.filter((i) => i !== opt);
                                  }
                                  handleAnswerChange(field.id, nextSelection);
                                }}
                                className="h-4 w-4 text-indigo-650 focus:ring-0 rounded"
                              />
                              {opt}
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* Dropdown */}
                    {field.type === 'dropdown' && (
                      <select
                        required={field.required}
                        value={answers[field.id] || ''}
                        onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                      >
                        <option value="">-- Select option --</option>
                        {field.options?.map((opt, oIdx) => (
                          <option key={oIdx} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}

                    {/* Rating Scale */}
                    {field.type === 'rating' && (
                      <div className="flex items-center gap-3">
                        {[1, 2, 3, 4, 5].map((val) => {
                          const activeRating = typeof answers[field.id] === 'number' ? (answers[field.id] as number) : 0;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => handleAnswerChange(field.id, val)}
                              className={`h-11 w-11 rounded-xl border text-sm font-bold flex items-center justify-center transition-all ${
                                val <= activeRating
                                  ? 'border-indigo-500 bg-indigo-500 text-white shadow-md shadow-indigo-500/10'
                                  : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Star className={`h-4 w-4 ${val <= activeRating ? 'fill-current' : ''}`} />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Slider */}
                    {field.type === 'slider' && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-450">Select value:</span>
                          <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg">
                            {typeof answers[field.id] === 'number' ? (answers[field.id] as number) : (field.min ?? 0)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={field.min ?? 0}
                          max={field.max ?? 10}
                          step={field.step ?? 1}
                          value={typeof answers[field.id] === 'number' ? (answers[field.id] as number) : (field.min ?? 0)}
                          onChange={(e) => handleAnswerChange(field.id, parseFloat(e.target.value))}
                          className="w-full accent-indigo-600 cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>Min: {field.min ?? 0}</span>
                          <span>Max: {field.max ?? 10}</span>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            );
          })}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-indigo-650 hover:bg-indigo-750 text-white font-semibold rounded-2xl shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all hover:translate-y-[-1px]"
          >
            {isSubmitting ? (
              <>
                <div className="h-4 w-4 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
                Saving response...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Feedback
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
