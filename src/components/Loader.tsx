import React from 'react';

// Full page loader overlay
export function FullPageLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3">
        <div className="relative flex items-center justify-center">
          <div className="h-16 w-16 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin"></div>
          <div className="absolute h-8 w-8 rounded-full border-4 border-purple-500/10 border-b-purple-500 animate-spin animate-reverse-spin"></div>
        </div>
        <span className="font-heading font-semibold text-lg text-slate-800 dark:text-slate-200 tracking-wide animate-pulse">
          Forging interface...
        </span>
      </div>
    </div>
  );
}

// Compact spinner for buttons and inline actions
export function Spinner({ className = 'h-4 w-4 text-white' }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );
}

// Dashboard card skeleton loader
export function DashboardCardSkeleton() {
  return (
    <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-6 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
        <div className="h-6 w-1/6 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
      </div>
      <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
      <div className="flex gap-2 pt-2">
        <div className="h-9 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        <div className="h-9 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
    </div>
  );
}

// Chart/Statistics dashboard grid skeleton
export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
            <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded"></div>
            <div className="h-8 w-1/3 bg-slate-200 dark:bg-slate-800 rounded mt-2"></div>
          </div>
        ))}
      </div>
      
      {/* Visual Chart block */}
      <div className="h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
        <div className="h-6 w-1/4 bg-slate-200 dark:bg-slate-800 rounded"></div>
        <div className="h-64 w-full bg-slate-100 dark:bg-slate-800/50 rounded-xl mt-4"></div>
      </div>
    </div>
  );
}
