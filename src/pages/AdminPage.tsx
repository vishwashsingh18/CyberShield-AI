import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileWarning,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import { HorizontalMetricBar } from '../components/ScoreGauge';
import { DEFAULT_LEARNING_MODULES } from '../data/learningModules';
import { extractFriendlyErrorMessage } from '../firebase/errors';
import { DashboardLayout } from '../layouts/DashboardLayout';
import {
  deleteLearningModuleAdmin,
  getAllLearningModulesAdmin,
  getAllLearningProgressAdmin,
  getAllQuizResultsAdmin,
  getAllReportsAdmin,
  getAllUsersAdmin,
  saveLearningModuleAdmin,
  updateReportStatusAdmin,
} from '../services/firestoreService';
import {
  LearningModule,
  LearningProgress,
  QuizResult,
  ReportStatus,
  SecurityReport,
  UserProfile,
} from '../types';
import { BLUEPRINT_LIMITS, slugifyModuleId } from '../utils/validation';

type AdminTab = 'overview' | 'reports' | 'content' | 'users';

export function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [quizzes, setQuizzes] = useState<QuizResult[]>([]);
  const [progressList, setProgressList] = useState<LearningProgress[]>([]);
  const [reports, setReports] = useState<SecurityReport[]>([]);
  const [modules, setModules] = useState<LearningModule[]>([]);

  // Report editing state
  const [reportDrafts, setReportDrafts] = useState<
    Record<string, { status: ReportStatus; notes: string }>
  >({});
  const [reportSavingId, setReportSavingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Content management form state
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [modTitle, setModTitle] = useState('');
  const [modCategory, setModCategory] = useState('Threat Recognition');
  const [modSummary, setModSummary] = useState('');
  const [modExplanation, setModExplanation] = useState('');
  const [modWarnings, setModWarnings] = useState('');
  const [modExample, setModExample] = useState('');
  const [modTips, setModTips] = useState('');
  const [modMinutes, setModMinutes] = useState(5);
  const [modPublished, setModPublished] = useState(true);
  const [modSaving, setModSaving] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [u, q, p, r, m] = await Promise.all([
        getAllUsersAdmin(),
        getAllQuizResultsAdmin(),
        getAllLearningProgressAdmin(),
        getAllReportsAdmin(),
        getAllLearningModulesAdmin(),
      ]);
      setUsers(u);
      setQuizzes(q);
      setProgressList(p);
      setReports(r);
      setModules(m);

      const drafts: Record<string, { status: ReportStatus; notes: string }> = {};
      r.forEach((rep) => {
        drafts[rep.id] = { status: rep.status, notes: rep.adminNotes || '' };
      });
      setReportDrafts(drafts);
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const analytics = useMemo(() => {
    const avgQuizPct =
      quizzes.length > 0
        ? Math.round(quizzes.reduce((sum, item) => sum + item.percentage, 0) / quizzes.length)
        : 0;
    const avgModulesDone =
      progressList.length > 0
        ? Math.round(
            (progressList.reduce((sum, p) => sum + p.completedModules.length, 0) /
              progressList.length) *
              10
          ) / 10
        : 0;
    const pendingReports = reports.filter((r) => r.status === 'pending').length;
    const resolvedReports = reports.filter((r) => r.status === 'resolved').length;
    return { avgQuizPct, avgModulesDone, pendingReports, resolvedReports };
  }, [quizzes, progressList, reports]);

  const handleSaveReport = async (reportId: string) => {
    const draft = reportDrafts[reportId];
    if (!draft) return;
    setReportSavingId(reportId);
    setActionMessage(null);
    try {
      await updateReportStatusAdmin(reportId, draft.status, draft.notes);
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status: draft.status, adminNotes: draft.notes } : r
        )
      );
      setActionMessage(`Updated report ${reportId} to status "${draft.status}".`);
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    } finally {
      setReportSavingId(null);
    }
  };

  const resetModuleForm = () => {
    setEditingModuleId(null);
    setModTitle('');
    setModCategory('Threat Recognition');
    setModSummary('');
    setModExplanation('');
    setModWarnings('');
    setModExample('');
    setModTips('');
    setModMinutes(5);
    setModPublished(true);
  };

  const startEditModule = (mod: LearningModule) => {
    setEditingModuleId(mod.id);
    setModTitle(mod.title);
    setModCategory(mod.category);
    setModSummary(mod.summary);
    setModExplanation(mod.explanation);
    setModWarnings(mod.warningSigns.join('\n'));
    setModExample(mod.exampleScenario);
    setModTips(mod.preventionTips.join('\n'));
    setModMinutes(mod.readMinutes);
    setModPublished(mod.published);
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionMessage(null);

    const warningSigns = modWarnings
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const preventionTips = modTips
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (
      modTitle.trim().length < BLUEPRINT_LIMITS.MODULE_TITLE_MIN ||
      modSummary.trim().length < BLUEPRINT_LIMITS.MODULE_SUMMARY_MIN ||
      modExplanation.trim().length < BLUEPRINT_LIMITS.MODULE_EXPLANATION_MIN ||
      modExample.trim().length < BLUEPRINT_LIMITS.MODULE_EXAMPLE_MIN
    ) {
      setError('Please complete all required module fields with sufficient detail.');
      return;
    }

    const isNew = !editingModuleId;
    const id = editingModuleId || slugifyModuleId(modTitle);

    setModSaving(true);
    try {
      await saveLearningModuleAdmin(
        {
          id,
          title: modTitle,
          category: modCategory,
          summary: modSummary,
          explanation: modExplanation,
          warningSigns,
          exampleScenario: modExample,
          preventionTips,
          readMinutes: modMinutes,
          published: modPublished,
        },
        isNew
      );
      setActionMessage(
        isNew ? `Published module "${modTitle}" to Firestore.` : `Updated module "${modTitle}".`
      );
      resetModuleForm();
      await loadAdminData();
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    } finally {
      setModSaving(false);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    setError(null);
    setActionMessage(null);
    try {
      await deleteLearningModuleAdmin(moduleId);
      setModules((prev) => prev.filter((m) => m.id !== moduleId));
      setActionMessage(`Deleted custom module "${moduleId}".`);
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Administrator Operations Console"
      breadcrumb="CyberShield / Admin Console"
    >
      <div className="space-y-8">
        {/* Segmented Admin Tabs + Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#0B1221] border border-slate-800">
            {[
              { id: 'overview' as AdminTab, label: 'Overview & Analytics' },
              { id: 'reports' as AdminTab, label: `Reports (${reports.length})` },
              { id: 'content' as AdminTab, label: `Content (${modules.length})` },
              { id: 'users' as AdminTab, label: `Users (${users.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  tab === item.id
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-4 text-xs text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {actionMessage && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-4 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* OVERVIEW & ANALYTICS */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-5">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-cyan-400" />
                  Registered Users
                </p>
                <p className="mt-2 text-2xl font-display font-bold text-slate-50 tabular-nums">
                  {users.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-5">
                <p className="text-xs text-slate-400">Quiz Attempts · Avg Score</p>
                <p className="mt-2 text-2xl font-display font-bold text-cyan-300 tabular-nums">
                  {quizzes.length} · {analytics.avgQuizPct}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-5">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                  Avg Modules / Learner
                </p>
                <p className="mt-2 text-2xl font-display font-bold text-slate-50 tabular-nums">
                  {analytics.avgModulesDone} / {DEFAULT_LEARNING_MODULES.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-5">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <FileWarning className="w-3.5 h-3.5 text-amber-400" />
                  Pending / Resolved Reports
                </p>
                <p className="mt-2 text-2xl font-display font-bold text-slate-50 tabular-nums">
                  {analytics.pendingReports} / {analytics.resolvedReports}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
                <h2 className="text-base font-display font-semibold text-slate-100">
                  Learning Progress Analytics
                </h2>
                {progressList.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No learner progress records in Firestore yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {DEFAULT_LEARNING_MODULES.map((mod) => {
                      const count = progressList.filter((p) =>
                        p.completedModules.includes(mod.id)
                      ).length;
                      return (
                        <HorizontalMetricBar
                          key={mod.id}
                          label={mod.title}
                          value={count}
                          max={Math.max(1, progressList.length)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
                <h2 className="text-base font-display font-semibold text-slate-100">
                  Recent Quiz Activity
                </h2>
                {quizzes.length === 0 ? (
                  <p className="text-sm text-slate-400">No quiz submissions recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-2 pr-3 font-medium">User ID</th>
                          <th className="py-2 px-3 font-medium text-right">Score</th>
                          <th className="py-2 pl-3 font-medium text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                        {quizzes.slice(0, 10).map((q) => (
                          <tr key={q.id}>
                            <td className="py-2.5 pr-3 text-slate-300 truncate max-w-[140px]">
                              {q.userId}
                            </td>
                            <td className="py-2.5 px-3 text-right text-cyan-300">
                              {q.score}/{q.totalQuestions} ({q.percentage}%)
                            </td>
                            <td className="py-2.5 pl-3 text-right text-slate-400 font-sans">
                              {q.completedAt ? q.completedAt.toLocaleDateString() : 'Recent'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* REPORTS MANAGEMENT */}
        {tab === 'reports' && (
          <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Submitted Awareness Reports
            </h2>
            {reports.length === 0 ? (
              <p className="text-sm text-slate-400">No awareness reports have been submitted.</p>
            ) : (
              <div className="space-y-4">
                {reports.map((rep) => {
                  const draft = reportDrafts[rep.id] || {
                    status: rep.status,
                    notes: rep.adminNotes || '',
                  };
                  return (
                    <div
                      key={rep.id}
                      className="rounded-xl border border-slate-800 bg-[#060B16] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-cyan-300 capitalize">
                          {rep.category.replace('-', ' ')} · User {rep.userId.slice(0, 8)}...
                        </span>
                        <span className="font-mono text-slate-400">
                          {rep.createdAt ? rep.createdAt.toLocaleString() : 'Recent'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-100">{rep.description}</p>
                      {rep.suspiciousIndicator && (
                        <p className="text-xs font-mono text-slate-400 break-all">
                          Indicator: {rep.suspiciousIndicator}
                        </p>
                      )}
                      <div className="pt-3 border-t border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                        <div className="md:col-span-3">
                          <select
                            aria-label={`Status for report ${rep.id}`}
                            value={draft.status}
                            onChange={(e) =>
                              setReportDrafts((prev) => ({
                                ...prev,
                                [rep.id]: { ...draft, status: e.target.value as ReportStatus },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-700 bg-[#0B1221] px-3 py-2 text-xs text-slate-100"
                          >
                            <option value="pending">pending</option>
                            <option value="reviewed">reviewed</option>
                            <option value="resolved">resolved</option>
                          </select>
                        </div>
                        <div className="md:col-span-7">
                          <input
                            type="text"
                            maxLength={BLUEPRINT_LIMITS.ADMIN_NOTES_MAX}
                            value={draft.notes}
                            onChange={(e) =>
                              setReportDrafts((prev) => ({
                                ...prev,
                                [rep.id]: { ...draft, notes: e.target.value },
                              }))
                            }
                            placeholder="Add administrator review notes..."
                            className="w-full rounded-lg border border-slate-700 bg-[#0B1221] px-3 py-2 text-xs text-slate-100"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <button
                            type="button"
                            disabled={reportSavingId === rep.id}
                            onClick={() => void handleSaveReport(rep.id)}
                            className="w-full py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 cursor-pointer disabled:opacity-50"
                          >
                            {reportSavingId === rep.id ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* CONTENT MANAGEMENT */}
        {tab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={(e) => void handleSaveModule(e)}
              className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-display font-semibold text-slate-100 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-cyan-400" />
                  <span>
                    {editingModuleId ? `Edit Module (${editingModuleId})` : 'Publish New Module'}
                  </span>
                </h2>
                {editingModuleId && (
                  <button
                    type="button"
                    onClick={resetModuleForm}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={modTitle}
                    onChange={(e) => setModTitle(e.target.value)}
                    placeholder="QR Code Phishing (Quishing)"
                    className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={modCategory}
                    onChange={(e) => setModCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Summary</label>
                <input
                  type="text"
                  required
                  value={modSummary}
                  onChange={(e) => setModSummary(e.target.value)}
                  placeholder="Concise 1-2 sentence overview (min 10 chars)"
                  className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Simple Explanation</label>
                <textarea
                  rows={3}
                  required
                  value={modExplanation}
                  onChange={(e) => setModExplanation(e.target.value)}
                  placeholder="Clear educational explanation (min 20 chars)"
                  className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Warning Signs (one per line)
                </label>
                <textarea
                  rows={2}
                  required
                  value={modWarnings}
                  onChange={(e) => setModWarnings(e.target.value)}
                  placeholder="Stickers placed over public QR codes..."
                  className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Realistic Fictional Example
                </label>
                <textarea
                  rows={2}
                  required
                  value={modExample}
                  onChange={(e) => setModExample(e.target.value)}
                  placeholder="Describe a fictional example scenario..."
                  className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Prevention Tips (one per line)
                </label>
                <textarea
                  rows={2}
                  required
                  value={modTips}
                  onChange={(e) => setModTips(e.target.value)}
                  placeholder="Preview the destination domain before opening..."
                  className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={modPublished}
                    onChange={(e) => setModPublished(e.target.checked)}
                    className="rounded border-slate-700"
                  />
                  Published on /learn
                </label>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span>Read mins:</span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={modMinutes}
                    onChange={(e) => setModMinutes(Number(e.target.value) || 5)}
                    className="w-16 rounded-lg border border-slate-800 bg-[#060B16] px-2 py-1 text-xs text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={modSaving}
                className="w-full py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 cursor-pointer disabled:opacity-50"
              >
                {modSaving
                  ? 'Saving Module...'
                  : editingModuleId
                  ? 'Update Module'
                  : 'Create & Publish Module'}
              </button>
            </form>

            <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
              <h2 className="text-base font-display font-semibold text-slate-100">
                Firestore Custom Modules
              </h2>
              <p className="text-xs text-slate-400">
                The 7 core built-in modules remain always available. Modules saved here are stored in Firestore <code className="font-mono">learningModules</code> and automatically merge onto <code className="font-mono">/learn</code>.
              </p>
              {modules.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#060B16] p-5 text-xs text-slate-400">
                  No custom Firestore modules published yet. Use the form on the left to add or override a module.
                </div>
              ) : (
                <div className="space-y-3">
                  {modules.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-800 bg-[#060B16] p-4 flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-cyan-300">
                          {m.category} · {m.published ? 'Published' : 'Draft'}
                        </p>
                        <p className="text-sm font-semibold text-slate-100 truncate">{m.title}</p>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{m.summary}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditModule(m)}
                          className="px-2.5 py-1 rounded-lg border border-slate-700 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteModule(m.id)}
                          className="p-1.5 rounded-lg border border-slate-800 text-rose-400 hover:bg-rose-950/30 cursor-pointer"
                          aria-label={`Delete ${m.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* REGISTERED USERS */}
        {tab === 'users' && (
          <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Registered Users ({users.length})
            </h2>
            {users.length === 0 ? (
              <p className="text-sm text-slate-400">No user profiles recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 pr-4 font-medium">Display Name</th>
                      <th className="py-2.5 px-4 font-medium">Email</th>
                      <th className="py-2.5 px-4 font-medium">UID</th>
                      <th className="py-2.5 pl-4 font-medium text-right">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {users.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-2.5 pr-4 text-slate-100 font-medium">{u.displayName}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-300">{u.email}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-500">{u.uid}</td>
                        <td className="py-2.5 pl-4 text-right font-mono text-slate-400 tabular-nums">
                          {u.createdAt ? u.createdAt.toLocaleDateString() : 'Active'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
