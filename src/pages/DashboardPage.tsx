import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  MailCheck,
  RefreshCw,
  Send,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { HorizontalMetricBar, ScoreGauge } from '../components/ScoreGauge';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_LEARNING_MODULES } from '../data/learningModules';
import { SIMULATION_SCENARIOS } from '../data/simulations';
import { extractFriendlyErrorMessage } from '../firebase/errors';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { DashboardLayout } from '../layouts/DashboardLayout';
import {
  getUserQuizResults,
  getUserReports,
  submitSecurityReport,
} from '../services/firestoreService';
import { QuizResult, ReportCategory, SecurityReport } from '../types';
import { BLUEPRINT_LIMITS } from '../utils/validation';

export function DashboardPage() {
  const {
    firebaseUser,
    profile,
    refreshSession,
    updateDisplayName,
    sendVerificationEmail,
  } = useAuth();
  const {
    completedModules,
    simulatorCompleted,
    safetyScore,
    loading: progressLoading,
  } = useLearningProgress();

  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
  const [reports, setReports] = useState<SecurityReport[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  // Profile edit
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [nameStatus, setNameStatus] = useState<string | null>(null);

  // Verification actions
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);

  // Report submission form
  const [reportCategory, setReportCategory] = useState<ReportCategory>('phishing');
  const [reportDescription, setReportDescription] = useState('');
  const [reportIndicator, setReportIndicator] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportFeedback, setReportFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const loadDashboardData = useCallback(async () => {
    if (!firebaseUser) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const [quizzes, userReports] = await Promise.all([
        getUserQuizResults(firebaseUser.uid),
        getUserReports(firebaseUser.uid),
      ]);
      setQuizHistory(quizzes);
      setReports(userReports);
    } catch (err) {
      setDataError(extractFriendlyErrorMessage(err));
    } finally {
      setDataLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    setNameInput(profile?.displayName || firebaseUser?.displayName || '');
  }, [profile, firebaseUser]);

  const recommendedModules = useMemo(() => {
    const doneSet = new Set(completedModules);
    return DEFAULT_LEARNING_MODULES.filter((m) => !doneSet.has(m.id)).slice(0, 3);
  }, [completedModules]);

  const averageQuizScore = useMemo(() => {
    if (quizHistory.length === 0) return 0;
    const sum = quizHistory.reduce((acc, q) => acc + q.percentage, 0);
    return Math.round(sum / quizHistory.length);
  }, [quizHistory]);

  const recentActivity = useMemo(() => {
    const items: { id: string; title: string; date: Date | null; detail: string }[] = [];
    quizHistory.slice(0, 4).forEach((q) => {
      items.push({
        id: `quiz-${q.id}`,
        title: `Completed Cyber Awareness Quiz (${q.score}/${q.totalQuestions})`,
        date: q.completedAt,
        detail: `${q.percentage}% score`,
      });
    });
    reports.slice(0, 4).forEach((r) => {
      items.push({
        id: `rep-${r.id}`,
        title: `Submitted ${r.category} awareness report`,
        date: r.createdAt,
        detail: `Status: ${r.status}`,
      });
    });
    return items
      .sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0))
      .slice(0, 5);
  }, [quizHistory, reports]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameStatus(null);
    try {
      await updateDisplayName(nameInput);
      setEditingName(false);
      setNameStatus('Profile display name updated.');
    } catch (err) {
      setNameStatus(extractFriendlyErrorMessage(err));
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setReportFeedback(null);

    if (!firebaseUser.emailVerified) {
      setReportFeedback({
        type: 'err',
        text: 'Please verify your email address before submitting an awareness report.',
      });
      return;
    }

    if (reportDescription.trim().length < BLUEPRINT_LIMITS.REPORT_DESC_MIN) {
      setReportFeedback({
        type: 'err',
        text: `Please enter at least ${BLUEPRINT_LIMITS.REPORT_DESC_MIN} characters describing the suspicious activity.`,
      });
      return;
    }

    setReportSubmitting(true);
    try {
      const created = await submitSecurityReport(
        firebaseUser.uid,
        reportCategory,
        reportDescription,
        reportIndicator
      );
      setReports((prev) => [created, ...prev]);
      setReportDescription('');
      setReportIndicator('');
      setReportFeedback({
        type: 'ok',
        text: 'Awareness report submitted and queued for administrator review.',
      });
    } catch (err) {
      setReportFeedback({
        type: 'err',
        text: extractFriendlyErrorMessage(err),
      });
    } finally {
      setReportSubmitting(false);
    }
  };

  const displayName =
    profile?.displayName || firebaseUser?.displayName || firebaseUser?.email || 'Learner';

  return (
    <DashboardLayout
      title={`Welcome back, ${displayName}`}
      breadcrumb="CyberShield / Personal Dashboard"
    >
      <div className="space-y-8">
        {/* Email Verification Gate Banner for unverified Email/Password users */}
        {firebaseUser && !firebaseUser.emailVerified && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-950/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-200 flex items-center gap-2">
                <MailCheck className="w-4 h-4 text-amber-400" />
                Verify your email address to enable Firestore saves
              </p>
              <p className="text-xs text-amber-100/80">
                Check your inbox for a verification link, then click refresh status below.
              </p>
              {verifyFeedback && <p className="text-xs text-cyan-200 pt-1">{verifyFeedback}</p>}
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await sendVerificationEmail();
                    setVerifyFeedback('Verification email sent.');
                  } catch (err) {
                    setVerifyFeedback(extractFriendlyErrorMessage(err));
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-amber-400/40 text-xs font-medium text-amber-100 hover:bg-amber-500/20 cursor-pointer"
              >
                Resend Email
              </button>
              <button
                type="button"
                onClick={async () => {
                  await refreshSession();
                  setVerifyFeedback('Session status refreshed.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-semibold hover:bg-amber-300 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh Status
              </button>
            </div>
          </div>
        )}

        {dataError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-4 text-sm text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{dataError}</span>
          </div>
        )}

        {/* Top KPI & Score Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400">Habit Readiness</p>
              <h2 className="text-lg font-display font-semibold text-slate-50 mt-1">
                Cyber Safety Score
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Based on your active digital safety checklist
              </p>
              <Link
                to="/tools?tab=score"
                className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                <span>Update Checklist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <ScoreGauge score={safetyScore} label="Readiness" size={112} />
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 flex flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400">Progress Summary</p>
                <h2 className="text-lg font-display font-semibold text-slate-50">
                  Learning & Assessment Telemetry
                </h2>
              </div>
              <div className="flex items-center gap-6 text-right font-mono tabular-nums">
                <div>
                  <p className="text-xs text-slate-400">Quizzes</p>
                  <p className="text-xl font-bold text-slate-50">{quizHistory.length}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Avg Quiz</p>
                  <p className="text-xl font-bold text-cyan-300">{averageQuizScore}%</p>
                </div>
              </div>
            </div>

            {progressLoading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-slate-800 rounded w-full" />
                <div className="h-4 bg-slate-800 rounded w-5/6" />
              </div>
            ) : (
              <div className="space-y-4">
                <HorizontalMetricBar
                  label="Learning Modules Completed"
                  value={completedModules.length}
                  max={DEFAULT_LEARNING_MODULES.length}
                />
                <HorizontalMetricBar
                  label="Attack Simulator Scenarios Practiced"
                  value={simulatorCompleted.length}
                  max={SIMULATION_SCENARIOS.length}
                />
              </div>
            )}
          </div>
        </div>

        {/* Profile & Recommended Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* User Profile */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-slate-100 flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-cyan-400" />
                <span>User Profile</span>
              </h2>
              {!editingName && firebaseUser?.emailVerified && (
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  className="text-xs font-medium text-cyan-300 hover:underline cursor-pointer"
                >
                  Edit Name
                </button>
              )}
            </div>

            {editingName ? (
              <form onSubmit={(e) => void handleSaveName(e)} className="space-y-3">
                <input
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-4 py-1.5 border-b border-slate-800/70">
                  <dt className="text-slate-400">Display Name</dt>
                  <dd className="text-slate-100 font-medium truncate">{displayName}</dd>
                </div>
                <div className="flex justify-between gap-4 py-1.5 border-b border-slate-800/70">
                  <dt className="text-slate-400">Email</dt>
                  <dd className="text-slate-200 font-mono text-xs truncate">
                    {firebaseUser?.email}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-1.5">
                  <dt className="text-slate-400">Member Since</dt>
                  <dd className="text-slate-300 text-xs font-mono tabular-nums">
                    {profile?.createdAt ? profile.createdAt.toLocaleDateString() : 'Active session'}
                  </dd>
                </div>
              </dl>
            )}
            {nameStatus && <p className="text-xs text-cyan-300">{nameStatus}</p>}
          </div>

          {/* Recommended Learning Modules */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-slate-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <span>Recommended Next Modules</span>
              </h2>
              <Link to="/learn" className="text-xs font-medium text-cyan-300 hover:underline">
                View All
              </Link>
            </div>

            {recommendedModules.length === 0 ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-sm text-emerald-200 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  You have completed all core curriculum modules. Keep testing your skills in the Cyber Quiz and Simulator!
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recommendedModules.map((mod) => (
                  <Link
                    key={mod.id}
                    to="/learn"
                    className="block rounded-xl border border-slate-800 bg-[#060B16] p-4 hover:border-cyan-500/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-cyan-300">
                          {mod.category} · {mod.readMinutes} min read
                        </p>
                        <p className="text-sm font-medium text-slate-100 mt-0.5">{mod.title}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quiz History & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Quiz History</span>
              </h2>
              <Link
                to="/quiz"
                className="text-xs font-semibold text-cyan-300 hover:underline"
              >
                New Attempt
              </Link>
            </div>

            {dataLoading ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-10 bg-slate-800 rounded-lg" />
                <div className="h-10 bg-slate-800 rounded-lg" />
              </div>
            ) : quizHistory.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#060B16] p-6 text-center space-y-3">
                <p className="text-sm text-slate-300">
                  No quiz attempts recorded yet. Complete the 12-question assessment to benchmark your awareness.
                </p>
                <Link
                  to="/quiz"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400"
                >
                  Start First Quiz
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 pr-4 font-medium">Date</th>
                      <th className="py-2.5 px-4 font-medium text-right">Score</th>
                      <th className="py-2.5 px-4 font-medium text-right">Percentage</th>
                      <th className="py-2.5 pl-4 font-medium text-right">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                    {quizHistory.slice(0, 8).map((attempt) => (
                      <tr key={attempt.id} className="hover:bg-slate-800/30">
                        <td className="py-2.5 pr-4 text-slate-300 font-sans">
                          {attempt.completedAt
                            ? attempt.completedAt.toLocaleDateString()
                            : 'Just now'}
                        </td>
                        <td className="py-2.5 px-4 text-right text-slate-100">
                          {attempt.score} / {attempt.totalQuestions}
                        </td>
                        <td className="py-2.5 px-4 text-right text-cyan-300 font-semibold">
                          {attempt.percentage}%
                        </td>
                        <td className="py-2.5 pl-4 text-right text-slate-400">
                          {attempt.durationSeconds}s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Recent Activity
            </h2>
            {recentActivity.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#060B16] p-6 text-sm text-slate-400">
                Your recent quiz submissions and awareness reports will appear here as you use CyberShield.
              </div>
            ) : (
              <ul className="space-y-3">
                {recentActivity.map((act) => (
                  <li
                    key={act.id}
                    className="rounded-xl border border-slate-800 bg-[#060B16] p-3.5 space-y-1"
                  >
                    <p className="text-xs font-medium text-slate-100">{act.title}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{act.detail}</span>
                      <span className="font-mono tabular-nums">
                        {act.date ? act.date.toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Submit & Track Awareness Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => void handleSubmitReport(e)}
            className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-display font-semibold text-slate-100 flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" />
                <span>Report Suspicious Digital Activity</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Log suspicious phishing or scam trends for awareness review. Never include real passwords or OTPs.
              </p>
            </div>

            <div>
              <label htmlFor="rep-cat" className="block text-xs font-medium text-slate-300 mb-1">
                Category
              </label>
              <select
                id="rep-cat"
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value as ReportCategory)}
                className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="phishing">Phishing Message</option>
                <option value="impersonation">Identity Impersonation</option>
                <option value="fake-offer">Fake Online Offer / Prize</option>
                <option value="unsafe-download">Unsafe Download Prompt</option>
                <option value="other">Other Suspicious Activity</option>
              </select>
            </div>

            <div>
              <label htmlFor="rep-ind" className="block text-xs font-medium text-slate-300 mb-1">
                Suspicious Sender / Domain (Optional)
              </label>
              <input
                id="rep-ind"
                type="text"
                maxLength={BLUEPRINT_LIMITS.REPORT_INDICATOR_MAX}
                value={reportIndicator}
                onChange={(e) => setReportIndicator(e.target.value)}
                placeholder="e.g. alert@campus-verify.example"
                className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label htmlFor="rep-desc" className="block text-xs font-medium text-slate-300 mb-1">
                Incident Summary
              </label>
              <textarea
                id="rep-desc"
                required
                rows={3}
                minLength={BLUEPRINT_LIMITS.REPORT_DESC_MIN}
                maxLength={BLUEPRINT_LIMITS.REPORT_DESC_MAX}
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Describe what happened without sharing private credentials or OTPs..."
                className="w-full rounded-lg border border-slate-800 bg-[#060B16] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {reportFeedback && (
              <p
                className={`text-xs ${
                  reportFeedback.type === 'ok' ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {reportFeedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={reportSubmitting}
              className="w-full py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition-colors cursor-pointer disabled:opacity-50"
            >
              {reportSubmitting ? 'Submitting...' : 'Submit Awareness Report'}
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 space-y-4">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Your Submitted Reports
            </h2>
            {reports.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#060B16] p-6 text-sm text-slate-400">
                You have not submitted any suspicious activity reports yet.
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-xl border border-slate-800 bg-[#060B16] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-cyan-300 capitalize">
                        {rep.category.replace('-', ' ')}
                      </span>
                      <span
                        className={`font-mono ${
                          rep.status === 'resolved'
                            ? 'text-emerald-400'
                            : rep.status === 'reviewed'
                            ? 'text-cyan-300'
                            : 'text-amber-300'
                        }`}
                      >
                        Status: {rep.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200">{rep.description}</p>
                    {rep.suspiciousIndicator && (
                      <p className="text-xs font-mono text-slate-400 break-all">
                        Indicator: {rep.suspiciousIndicator}
                      </p>
                    )}
                    {rep.adminNotes && (
                      <p className="text-xs text-slate-300 pt-2 border-t border-slate-800">
                        <strong className="text-slate-100">Reviewer note:</strong> {rep.adminNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
