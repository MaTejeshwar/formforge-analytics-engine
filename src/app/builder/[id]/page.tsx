'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, Plus, Eye, Save, ToggleLeft, ToggleRight, 
  Trash2, Copy, ArrowUp, ArrowDown, Settings, Sliders, Type, 
  CheckSquare, Check, EyeOff, PlusCircle, HelpCircle, ExternalLink
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useToastStore } from '@/lib/toastStore';
import { FullPageLoader } from '@/components/Loader';
import { IFormField } from '@/lib/models/Form';

export default function BuilderPageWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <FormBuilder formId={id} />;
}

function FormBuilder({ formId }: { formId: string }) {
  const router = useRouter();
  const { 
    activeForm, isSaving, saveError, isAuthenticated, isAuthLoading,
    setActiveForm, updateFormMetadata, addField, updateField, deleteField, 
    duplicateField, reorderFields, saveForm, publishForm 
  } = useAppStore();
  const { showToast } = useToastStore();

  const [previewMode, setPreviewMode] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Authentication check
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  // Load Form from DB
  useEffect(() => {
    async function loadForm() {
      setFetching(true);
      const savedToken = localStorage.getItem('token');
      try {
        const res = await fetch(`/api/forms/${formId}`, {
          headers: savedToken ? { Authorization: `Bearer ${savedToken}` } : {},
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setActiveForm(data.form);
        } else {
          showToast(data.error || 'Failed to load form builder', 'error');
          router.push('/dashboard');
        }
      } catch {
        showToast('Network error loading form details', 'error');
        router.push('/dashboard');
      } finally {
        setFetching(false);
      }
    }
    if (isAuthenticated) {
      loadForm();
    }
  }, [formId, isAuthenticated, setActiveForm, router, showToast]);

  // Autosave triggered periodically or on manual click
  const handleSave = async () => {
    const success = await saveForm();
    if (success) {
      showToast('Form structure saved successfully!', 'success');
    } else {
      showToast(saveError || 'Failed to save form changes', 'error');
    }
  };

  const handlePublishToggle = async () => {
    if (!activeForm) return;
    const nextPublishedState = !activeForm.isPublished;
    const ok = await publishForm(nextPublishedState);
    if (ok) {
      showToast(
        nextPublishedState 
          ? 'Assessment published! Responses can now be accepted via the public link.' 
          : 'Assessment unpublished. Form is now in draft mode.',
        'success'
      );
    } else {
      showToast('Failed to toggle publish status.', 'error');
    }
  };

  if (isAuthLoading || fetching || !activeForm) {
    return <FullPageLoader />;
  }

  // List of question type tools
  const TOOLBOX = [
    { type: 'short_text', label: 'Short Text', icon: <Type className="h-4 w-4" /> },
    { type: 'long_text', label: 'Paragraph Text', icon: <AlignLeftIcon className="h-4 w-4" /> },
    { type: 'multiple_choice', label: 'Multiple Choice', icon: <CheckCircleIcon className="h-4 w-4" /> },
    { type: 'multi_select', label: 'Multi-Select', icon: <CheckSquare className="h-4 w-4" /> },
    { type: 'dropdown', label: 'Dropdown Select', icon: <ChevronDownIcon className="h-4 w-4" /> },
    { type: 'rating', label: 'Rating Scale', icon: <StarIcon className="h-4 w-4" /> },
    { type: 'slider', label: 'Number Slider', icon: <Sliders className="h-4 w-4" /> },
  ] as const;

  return (
    <div className="flex-grow flex flex-col h-[calc(100vh-64px)] overflow-hidden">
      {/* Top Builder Navbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assessment Builder</span>
            <input
              type="text"
              value={activeForm.title || ''}
              onChange={(e) => updateFormMetadata({ title: e.target.value })}
              className="text-lg font-bold font-heading text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 focus:outline-none transition-all py-0.5"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Status Badge */}
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
            activeForm.isPublished
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
              : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
          }`}>
            {activeForm.isPublished ? 'Published' : 'Draft Mode'}
          </span>

          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`px-4 py-2 text-sm font-semibold rounded-xl border flex items-center gap-1.5 transition-all ${
              previewMode
                ? 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-500/30 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Eye className="h-4 w-4" />
            {previewMode ? 'Edit Form' : 'Live Preview'}
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md flex items-center gap-1.5 transition-all"
          >
            <Save className="h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            onClick={handlePublishToggle}
            className={`px-4 py-2 border rounded-xl font-semibold text-sm flex items-center gap-1.5 transition-all ${
              activeForm.isPublished
                ? 'border-rose-500/20 bg-rose-50/10 hover:bg-rose-50/20 text-rose-600 dark:text-rose-400'
                : 'border-emerald-500/20 bg-emerald-50/10 hover:bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {activeForm.isPublished ? (
              <>
                <ToggleRight className="h-5 w-5 text-rose-500" />
                Unpublish
              </>
            ) : (
              <>
                <ToggleLeft className="h-5 w-5 text-emerald-500" />
                Publish
              </>
            )}
          </button>
        </div>
      </div>

      {previewMode ? (
        // Preview Workspace
        <div className={`flex-grow overflow-y-auto p-8 flex justify-center bg-slate-100 dark:bg-[#0b101b] ${
          activeForm.theme === 'midnight_neon' ? 'midnight-neon-theme' : ''
        }`}>
          <div className="w-full max-w-2xl text-left space-y-6">
            <div className="p-8 rounded-3xl glass-panel border border-slate-250/20 shadow-xl space-y-4">
              <h1 className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white">
                {activeForm.title || 'Untitled Assessment'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
                {activeForm.description || 'No description provided.'}
              </p>
            </div>

            {/* Questions list preview */}
            <div className="space-y-4">
              {activeForm.fields && activeForm.fields.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-light glass-panel rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
                  This form is currently empty. Switch back to Edit Mode to add questions.
                </div>
              ) : (
                activeForm.fields?.map((field, idx) => (
                  <div key={field.id} className="p-6 rounded-2xl glass-panel border border-slate-250/10 space-y-4 shadow-sm">
                    <label className="block text-sm font-bold text-slate-800 dark:text-slate-200">
                      {idx + 1}. {field.label} {field.required && <span className="text-rose-500">*</span>}
                    </label>

                    {field.type === 'short_text' && (
                      <input
                        type="text"
                        disabled
                        placeholder={field.placeholder || 'Text response placeholder...'}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/30 dark:bg-slate-900/30 text-sm focus:outline-none"
                      />
                    )}

                    {field.type === 'long_text' && (
                      <textarea
                        disabled
                        rows={3}
                        placeholder={field.placeholder || 'Long response placeholder...'}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/30 dark:bg-slate-900/30 text-sm focus:outline-none resize-none"
                      />
                    )}

                    {field.type === 'multiple_choice' && (
                      <div className="space-y-2">
                        {field.options?.map((opt, oIdx) => (
                          <label key={oIdx} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-350 cursor-pointer">
                            <input type="radio" disabled name={field.id} className="h-4 w-4 text-indigo-600 focus:ring-0" />
                            {opt}
                          </label>
                        ))}
                      </div>
                    )}

                    {field.type === 'multi_select' && (
                      <div className="space-y-2">
                        {field.options?.map((opt, oIdx) => (
                          <label key={oIdx} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-350 cursor-pointer">
                            <input type="checkbox" disabled className="h-4 w-4 text-indigo-600 focus:ring-0 rounded" />
                            {opt}
                          </label>
                        ))}
                      </div>
                    )}

                    {field.type === 'dropdown' && (
                      <select disabled className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/30 dark:bg-slate-900/30 text-sm">
                        <option>Choose an option...</option>
                        {field.options?.map((opt, oIdx) => (
                          <option key={oIdx}>{opt}</option>
                        ))}
                      </select>
                    )}

                    {field.type === 'rating' && (
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((val) => (
                          <button
                            key={val}
                            disabled
                            className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/30 dark:bg-slate-900/30 text-sm font-bold flex items-center justify-center"
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    )}

                    {field.type === 'slider' && (
                      <div className="space-y-1">
                        <input
                          type="range"
                          disabled
                          min={field.min ?? 0}
                          max={field.max ?? 10}
                          step={field.step ?? 1}
                          className="w-full accent-indigo-650"
                        />
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>Min: {field.min ?? 0}</span>
                          <span>Max: {field.max ?? 10}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        // Editor workspace split view
        <div className="flex-grow flex h-full overflow-hidden">
          {/* Left Toolbox */}
          <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Toolbox</div>
              <div className="grid grid-cols-1 gap-2">
                {TOOLBOX.map((tool) => (
                  <button
                    key={tool.type}
                    onClick={() => addField(tool.type)}
                    className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-250 transition-all font-semibold text-sm text-left group"
                  >
                    <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      {tool.icon}
                    </div>
                    {tool.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Public Access quick action */}
            {activeForm.isPublished && (
              <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2 text-left">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Public Access Enabled</span>
                <p className="text-[10px] text-slate-400 leading-normal">Your form accepts student submissions. Open public link below:</p>
                <Link
                  href={`/f/${activeForm.slug}`}
                  target="_blank"
                  className="flex items-center justify-between p-2 bg-emerald-500 text-white rounded-lg text-xs font-bold text-center w-full"
                >
                  Open Link
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            )}
          </aside>

          {/* Middle Builder Canvas */}
          <main className="flex-grow overflow-y-auto bg-slate-50/50 dark:bg-slate-950/20 p-6 md:p-8 flex justify-center">
            <div className="w-full max-w-2xl space-y-6">
              {/* Form Metadata Section */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left space-y-4 shadow-sm">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</label>
                  <textarea
                    value={activeForm.description || ''}
                    onChange={(e) => updateFormMetadata({ description: e.target.value })}
                    placeholder="Enter description..."
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                  />
                </div>
              </div>

              {/* Questions Area */}
              <div className="space-y-4">
                {activeForm.fields && activeForm.fields.length === 0 ? (
                  <div className="p-16 rounded-3xl border-2 border-dashed border-slate-250 dark:border-slate-850 flex flex-col items-center justify-center text-center space-y-4 bg-white/40 dark:bg-slate-900/10">
                    <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                      <Plus className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-slate-800 dark:text-slate-200">Form is empty</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-450 mt-1 max-w-xs font-light">
                        Select a field type from the toolbox on the left to add your first question card.
                      </p>
                    </div>
                  </div>
                ) : (
                  activeForm.fields?.map((field, idx) => (
                    <QuestionEditorCard
                      key={field.id}
                      field={field}
                      index={idx}
                      total={activeForm.fields?.length || 0}
                      onUpdate={(updates) => updateField(field.id, updates)}
                      onDelete={() => deleteField(field.id)}
                      onDuplicate={() => duplicateField(field.id)}
                      onMoveUp={() => reorderFields(idx, idx - 1)}
                      onMoveDown={() => reorderFields(idx, idx + 1)}
                      availableFields={activeForm.fields || []}
                    />
                  ))
                )}
              </div>
            </div>
          </main>

          {/* Right Sidebar Themes & Options */}
          <aside className="w-72 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-6 overflow-y-auto text-left">
            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Settings className="h-3.5 w-3.5" />
                Form Theme Settings
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'light', label: 'Light Classic', style: 'bg-white border-slate-200 text-slate-800' },
                  { id: 'dark', label: 'Dark Classic', style: 'bg-slate-950 border-slate-800 text-white' },
                  { id: 'glassmorphism', label: 'Glassmorphic', style: 'bg-indigo-50/50 border-indigo-200/50 text-indigo-650' },
                  { id: 'midnight_neon', label: 'Midnight Glow', style: 'bg-purple-950/20 border-purple-500/20 text-purple-400' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => updateFormMetadata({ theme: t.id as 'light' | 'dark' | 'glassmorphism' | 'midnight_neon' })}
                    className={`p-3 rounded-xl border flex flex-col justify-between text-xs font-bold h-20 transition-all ${t.style} ${
                      activeForm.theme === t.id 
                        ? 'ring-2 ring-indigo-500 border-indigo-500'
                        : 'opacity-70 hover:opacity-100 shadow-sm'
                    }`}
                  >
                    <span>{t.label}</span>
                    {activeForm.theme === t.id && (
                      <span className="self-end h-4 w-4 bg-indigo-500 text-white rounded-full flex items-center justify-center">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Autosave & Draft</div>
              <div className="text-xs text-slate-500 font-light leading-normal space-y-2">
                <p>• Changes in structure autosave client-side and can be committed securely.</p>
                <p>• Unpublished forms can be previewed by the instructor but show a 403 error page to public users.</p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

// Question Editor Card Component
function QuestionEditorCard({
  field,
  index,
  total,
  onUpdate,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  availableFields,
}: {
  field: IFormField;
  index: number;
  total: number;
  onUpdate: (updates: Partial<IFormField>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  availableFields: IFormField[];
}) {
  const [optionInput, setOptionInput] = useState('');
  const [showConditional, setShowConditional] = useState(!!field.showIf);

  // Available triggers for conditional rendering (only questions appearing BEFORE the current question)
  const triggerFields = availableFields.slice(0, index).filter((f) => 
    ['multiple_choice', 'dropdown', 'rating'].includes(f.type)
  );

  const handleAddOption = () => {
    if (!optionInput.trim()) return;
    const currentOptions = field.options ? [...field.options] : [];
    if (!currentOptions.includes(optionInput.trim())) {
      onUpdate({ options: [...currentOptions, optionInput.trim()] });
      setOptionInput('');
    }
  };

  const handleRemoveOption = (optToRemove: string) => {
    const currentOptions = field.options ? [...field.options] : [];
    onUpdate({ options: currentOptions.filter((o) => o !== optToRemove) });
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left space-y-4 group">
      {/* Top Header Row */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
            Q{index + 1}
          </span>
          <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider bg-indigo-500/10 px-2 py-1 rounded">
            {field.type.replace('_', ' ')}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onMoveUp}
            disabled={index === 0}
            className="p-1.5 text-slate-500 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 rounded-lg"
            title="Move Up"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            onClick={onMoveDown}
            disabled={index === total - 1}
            className="p-1.5 text-slate-500 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 rounded-lg"
            title="Move Down"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            onClick={onDuplicate}
            className="p-1.5 text-slate-500 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            title="Duplicate"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inputs area */}
      <div className="space-y-4">
        {/* Label Field */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Question Label</label>
          <input
            type="text"
            value={field.label}
            onChange={(e) => onUpdate({ label: e.target.value })}
            placeholder="Type your question label..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
          />
        </div>

        {/* Options Editor for multiple_choice, multi_select, dropdown */}
        {['multiple_choice', 'multi_select', 'dropdown'].includes(field.type) && (
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-850 pt-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Configure Options</label>
            
            {/* List options */}
            <div className="flex flex-wrap gap-2">
              {field.options?.map((opt, oIdx) => (
                <div
                  key={oIdx}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-350 border border-slate-200/50 dark:border-slate-750"
                >
                  <span>{opt}</span>
                  <button
                    onClick={() => handleRemoveOption(opt)}
                    className="p-0.5 rounded text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-white"
                  >
                    <Plus className="h-3 w-3 rotate-45" />
                  </button>
                </div>
              ))}
            </div>

            {/* Input field to add option */}
            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                placeholder="New option..."
                value={optionInput}
                onChange={(e) => setOptionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddOption();
                  }
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-white/40 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                onClick={handleAddOption}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500 hover:text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>
        )}

        {/* Placeholder for text inputs */}
        {['short_text', 'long_text'].includes(field.type) && (
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Placeholder Text</label>
            <input
              type="text"
              value={field.placeholder || ''}
              onChange={(e) => onUpdate({ placeholder: e.target.value })}
              placeholder="e.g. Type your feedback..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>
        )}

        {/* Sliders config */}
        {field.type === 'slider' && (
          <div className="grid grid-cols-3 gap-3 border-t border-slate-100 dark:border-slate-850 pt-3">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Min Value</label>
              <input
                type="number"
                value={field.min ?? 0}
                onChange={(e) => onUpdate({ min: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-xs focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Max Value</label>
              <input
                type="number"
                value={field.max ?? 10}
                onChange={(e) => onUpdate({ max: parseInt(e.target.value) || 10 })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-xs focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Step size</label>
              <input
                type="number"
                value={field.step ?? 1}
                onChange={(e) => onUpdate({ step: parseFloat(e.target.value) || 1 })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-xs focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Required Toggle & Logic Show triggers */}
        <div className="border-t border-slate-100 dark:border-slate-850 pt-3 flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-450 cursor-pointer">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => onUpdate({ required: e.target.checked })}
              className="h-4 w-4 text-indigo-650 focus:ring-0 rounded"
            />
            Required Question
          </label>

          {/* Conditional Logic Activator */}
          <button
            type="button"
            onClick={() => {
              const toggled = !showConditional;
              setShowConditional(toggled);
              if (!toggled) {
                onUpdate({ showIf: undefined });
              }
            }}
            className={`text-xs font-semibold flex items-center gap-1 py-1 px-2.5 rounded-lg border transition-all ${
              showConditional 
                ? 'bg-indigo-50 dark:bg-indigo-950/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Conditional Logic
          </button>
        </div>

        {/* Conditional Logic Inputs */}
        {showConditional && (
          <div className="p-3 bg-slate-50 dark:bg-slate-950/30 rounded-xl border border-slate-100 dark:border-slate-850 space-y-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <EyeOff className="h-3.5 w-3.5 text-indigo-400" />
              Question Visibility Rules
            </div>
            
            {triggerFields.length === 0 ? (
              <div className="text-[10px] text-slate-400 leading-normal">
                No choice/rating questions available before this question to use as dynamic triggers.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Trigger Question Selector */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400">Show this question if:</label>
                  <select
                    value={field.showIf?.fieldId || ''}
                    onChange={(e) => {
                      const selectedField = triggerFields.find((f) => f.id === e.target.value);
                      onUpdate({
                        showIf: e.target.value 
                          ? { 
                              fieldId: e.target.value, 
                              value: selectedField?.options?.[0] || selectedField?.type === 'rating' ? '5' : '' 
                            } 
                          : undefined
                      });
                    }}
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 rounded-lg text-xs"
                  >
                    <option value="">-- Select trigger question --</option>
                    {triggerFields.map((f, fIdx) => (
                      <option key={f.id} value={f.id}>Q{fIdx + 1}: {f.label}</option>
                    ))}
                  </select>
                </div>

                {/* Trigger Value Selector */}
                {field.showIf?.fieldId && (
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400">Has the value:</label>
                    {(() => {
                      const triggerField = triggerFields.find((tf) => tf.id === field.showIf?.fieldId);
                      if (triggerField?.type === 'rating') {
                        return (
                          <select
                            value={field.showIf.value}
                            onChange={(e) => onUpdate({ showIf: { ...field.showIf!, value: e.target.value } })}
                            className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 rounded-lg text-xs"
                          >
                            {[1, 2, 3, 4, 5].map((v) => (
                              <option key={v} value={v.toString()}>{v} Stars</option>
                            ))}
                          </select>
                        );
                      }
                      
                      return (
                        <select
                          value={field.showIf.value}
                          onChange={(e) => onUpdate({ showIf: { ...field.showIf!, value: e.target.value } })}
                          className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 rounded-lg text-xs"
                        >
                          {triggerField?.options?.map((opt, optIdx) => (
                            <option key={optIdx} value={opt}>{opt}</option>
                          ))}
                        </select>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Inline Sub-Icons
function AlignLeftIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="21" y1="6" x2="3" y2="6"></line>
      <line x1="15" y1="12" x2="3" y2="12"></line>
      <line x1="17" y1="18" x2="3" y2="18"></line>
    </svg>
  );
}

function CheckCircleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="m9 12 2 2 4-4"></path>
    </svg>
  );
}

function ChevronDownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6"></path>
    </svg>
  );
}

function StarIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  );
}
