'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, Download, RefreshCw, BarChart3, Users, Calendar, Sparkles, 
  MessageSquare, CheckCircle2, Smile, Meh, Frown
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { useAppStore } from '@/lib/store';
import { useToastStore } from '@/lib/toastStore';
import { FullPageLoader, AnalyticsSkeleton } from '@/components/Loader';
import { IFormField, IForm } from '@/lib/models/Form';

export default function AnalyticsPageWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AnalyticsDashboard formId={id} />;
}

function AnalyticsDashboard({ formId }: { formId: string }) {
  const router = useRouter();
  const { 
    isAuthenticated, isAuthLoading, analytics, responses,
    isAnalyticsLoading, isResponsesLoading, fetchAnalytics, fetchResponses 
  } = useAppStore();
  const { showToast } = useToastStore();

  const [activeTab, setActiveTab] = useState<'metrics' | 'responses'>('metrics');
  const [formDetails, setFormDetails] = useState<Partial<IForm> | null>(null);

  // Authentication check
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  // Fetch form configuration and analytics on mount
  useEffect(() => {
    async function loadFormDetails() {
      const savedToken = localStorage.getItem('token');
      try {
        const res = await fetch(`/api/forms/${formId}`, {
          headers: savedToken ? { Authorization: `Bearer ${savedToken}` } : {},
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setFormDetails(data.form);
        }
      } catch (e) {
        console.error(e);
      }
    }

    if (isAuthenticated) {
      loadFormDetails();
      fetchAnalytics(formId);
      fetchResponses(formId);
    }
  }, [formId, isAuthenticated, fetchAnalytics, fetchResponses]);

  const handleRefresh = async () => {
    showToast('Recalculating analytics aggregates...', 'info');
    await fetchAnalytics(formId);
    await fetchResponses(formId);
    showToast('Analytics refreshed!', 'success');
  };

  // CSV Exporter
  const exportToCSV = () => {
    if (responses.length === 0 || !formDetails) {
      showToast('No responses available to export.', 'error');
      return;
    }

    // Build headers
    const headers = ['Response ID', 'Submission Date', 'Sentiment Label', 'Sentiment Score'];
    const fields = formDetails.fields || [];
    fields.forEach((f: IFormField) => {
      headers.push(f.label.replace(/"/g, '""'));
    });

    const csvRows = [headers.map(h => `"${h}"`).join(',')];

    // Build rows
    responses.forEach((resp) => {
      const answers = resp.answers || {};
      const row = [
        resp._id,
        new Date(resp.createdAt).toISOString(),
        resp.sentiment?.label || 'neutral',
        resp.sentiment?.score || 0,
      ];

      fields.forEach((f: IFormField) => {
        const ans = answers[f.id];
        let ansString = '';
        if (ans !== undefined && ans !== null) {
          if (Array.isArray(ans)) {
            ansString = ans.join('; ');
          } else {
            ansString = ans.toString();
          }
        }
        row.push(ansString.replace(/"/g, '""'));
      });

      csvRows.push(row.map(val => `"${val}"`).join(','));
    });

    // Create file trigger
    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${(formDetails.title || 'form').toLowerCase().replace(/\s+/g, '_')}_responses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded!', 'success');
  };

  if (isAuthLoading || !formDetails) {
    return <FullPageLoader />;
  }

  // Pre-process sentiment donut data
  const sentimentSummary = analytics?.sentimentSummary || { positiveCount: 0, neutralCount: 0, negativeCount: 0, averageScore: 0 };
  const sentimentChartData = [
    { name: 'Positive', value: sentimentSummary.positiveCount, color: '#10b981' },
    { name: 'Neutral', value: sentimentSummary.neutralCount, color: '#64748b' },
    { name: 'Negative', value: sentimentSummary.negativeCount, color: '#f43f5e' },
  ].filter(item => item.value > 0);

  // Pre-process Rating & Slider averages bar chart data
  const ratingAverages = analytics?.averageRatings || {};
  const sliderAverages = analytics?.sliderAverages || {};
  
  const ratingChartData = formDetails.fields
    ?.filter((f: IFormField) => f.type === 'rating' || f.type === 'slider')
    .map((f: IFormField) => {
      const avg = f.type === 'rating' ? ratingAverages[f.id] : sliderAverages[f.id];
      const maxVal = f.type === 'rating' ? 5 : (f.max ?? 10);
      // Normalized percentage for cleaner visual comparison
      const percentageVal = avg ? Math.round((avg / maxVal) * 100) : 0;
      
      return {
        label: f.label.length > 25 ? `${f.label.substring(0, 25)}...` : f.label,
        Average: avg || 0,
        Max: maxVal,
        percentageVal,
      };
    }) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 flex-grow">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Feedback Analytics</span>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-slate-900 dark:text-white">
              {formDetails.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleRefresh}
            className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-200 transition-all flex items-center gap-1.5 text-sm font-semibold"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Data
          </button>
          <button
            onClick={exportToCSV}
            className="p-2.5 rounded-xl bg-indigo-650 hover:bg-indigo-750 text-white shadow-md transition-all flex items-center gap-1.5 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex gap-6">
        <button
          onClick={() => setActiveTab('metrics')}
          className={`pb-4 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'metrics'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Metrics Overview
        </button>
        <button
          onClick={() => setActiveTab('responses')}
          className={`pb-4 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'responses'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Users className="h-4 w-4" />
          Submissions Log ({responses.length})
        </button>
      </div>

      {isAnalyticsLoading || isResponsesLoading ? (
        <AnalyticsSkeleton />
      ) : activeTab === 'metrics' ? (
        // Metrics tab
        <div className="space-y-8 text-left">
          {/* Aggregates row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total submissions count */}
            <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-450 uppercase tracking-wider">Submissions</span>
                <div className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white">
                  {analytics?.responseCount || 0}
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Users className="h-5 w-5" />
              </div>
            </div>

            {/* Completion Rate */}
            <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-455 uppercase tracking-wider">Completion Rate</span>
                <div className="text-3xl font-heading font-extrabold text-indigo-600 dark:text-indigo-400">
                  {analytics?.completionRate || 0}%
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>

            {/* Average Sentiment score */}
            <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-450 uppercase tracking-wider">Sentiment Score</span>
                <div className="text-3xl font-heading font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  {sentimentSummary.averageScore || 0}
                  <Sparkles className="h-4.5 w-4.5 text-indigo-400 fill-current" />
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Smile className="h-5 w-5" />
              </div>
            </div>

            {/* Form status */}
            <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-450 uppercase tracking-wider">Engine Status</span>
                <div className={`text-xl font-heading font-extrabold ${formDetails.isPublished ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {formDetails.isPublished ? 'Accepting Responses' : 'Draft Access Only'}
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Calendar className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Core charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Daily submissions trend area chart */}
            <div className="lg:col-span-2 p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1">
                <Calendar className="h-4 w-4 text-indigo-500" />
                Submissions Trend (Daily)
              </h3>
              <div className="h-72 w-full">
                {analytics?.dailyResponseTrend && analytics.dailyResponseTrend.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.dailyResponseTrend}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          color: '#fff',
                        }}
                      />
                      <Area type="monotone" dataKey="count" name="Submissions" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 font-light text-sm">
                    No timeline history active. Seed mock data on Landing page.
                  </div>
                )}
              </div>
            </div>

            {/* Sentiment donut chart */}
            <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 shadow-sm space-y-4 flex flex-col justify-between">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1">
                <Smile className="h-4 w-4 text-indigo-500" />
                Suggestions Sentiment
              </h3>
              <div className="h-48 w-full flex items-center justify-center">
                {sentimentChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sentimentChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {sentimentChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-slate-400 font-light text-xs">No text sentiment scored yet.</div>
                )}
              </div>
              
              {/* Legend details */}
              <div className="flex justify-around gap-2 text-xs font-semibold pt-2 border-t border-slate-100 dark:border-slate-850">
                <span className="flex items-center gap-1 text-emerald-500">
                  <Smile className="h-4 w-4" /> {sentimentSummary.positiveCount} Pos
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Meh className="h-4 w-4" /> {sentimentSummary.neutralCount} Neu
                </span>
                <span className="flex items-center gap-1 text-rose-500">
                  <Frown className="h-4 w-4" /> {sentimentSummary.negativeCount} Neg
                </span>
              </div>
            </div>
          </div>

          {/* Rating Comparators bar chart */}
          {ratingChartData.length > 0 && (
            <div className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1">
                <BarChart3 className="h-4 w-4 text-indigo-500" />
                Averages: Rating Scales & Sliders
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ratingChartData} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="Average" fill="#818cf8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Option frequencies breakdown for MCQ/Selects */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formDetails.fields
              ?.filter((f: IFormField) => ['multiple_choice', 'multi_select', 'dropdown'].includes(f.type))
              .map((field: IFormField) => {
                const freqs = analytics?.optionFrequencies?.[field.id] || {};
                const chartData = field.options?.map((opt: string) => ({
                  name: opt,
                  Count: freqs[opt] || 0,
                })) || [];

                return (
                  <div key={field.id} className="p-6 rounded-2xl glass-panel border border-slate-200/50 dark:border-slate-800/30 shadow-sm space-y-4">
                    <h4 className="text-xs font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest leading-normal">
                      Option Frequency: {field.label}
                    </h4>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ left: -10, right: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                          <XAxis type="number" stroke="#94a3b8" fontSize={9} tickLine={false} allowDecimals={false} />
                          <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} width={80} />
                          <Tooltip />
                          <Bar dataKey="Count" fill="#c084fc" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      ) : (
        // Submissions Log tab
        <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/30 shadow-sm text-left space-y-4">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1">
            <MessageSquare className="h-4 w-4 text-indigo-500" />
            Student Responses Log
          </h3>

          {responses.length === 0 ? (
            <div className="p-12 text-center text-slate-400 font-light border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              No submissions logged yet. Open the public link to record a response.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Sentiment</th>
                    {formDetails.fields?.slice(0, 3).map((f: IFormField) => (
                      <th key={f.id} className="py-3 px-4 max-w-[150px] truncate">{f.label}</th>
                    ))}
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {responses.map((resp) => {
                    const ans = resp.answers || {};
                    const sentiment = resp.sentiment || { label: 'neutral', score: 0 };
                    
                    return (
                      <tr key={resp._id.toString()} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-400 font-medium">
                          {new Date(resp.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            sentiment.label === 'positive'
                              ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10'
                              : sentiment.label === 'negative'
                              ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-500/10'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}>
                            {sentiment.label} ({sentiment.score})
                          </span>
                        </td>
                        {formDetails.fields?.slice(0, 3).map((f: IFormField) => {
                          const val = ans[f.id];
                          let display = '-';
                          if (val !== undefined && val !== null) {
                            display = Array.isArray(val) ? val.join(', ') : val.toString();
                          }
                          return (
                            <td key={f.id} className="py-3 px-4 max-w-[150px] truncate text-slate-600 dark:text-slate-350 text-xs">
                              {display}
                            </td>
                          );
                        })}
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              // Custom modal alert showing full responses
                              const visibleLines = Object.entries(ans)
                                .map(([key, val]) => {
                                  const label = formDetails.fields?.find((f: IFormField) => f.id === key)?.label || key;
                                  const display = Array.isArray(val) ? val.join(', ') : val;
                                  return `• ${label}:\n   → ${display}`;
                                })
                                .join('\n\n');
                              
                              alert(`Response Log Details:\n\nDate: ${new Date(resp.createdAt).toLocaleString()}\nSentiment: ${sentiment.label} (Score: ${sentiment.score})\n\nAnswers:\n${visibleLines}`);
                            }}
                            className="text-xs font-bold text-indigo-650 hover:underline"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
