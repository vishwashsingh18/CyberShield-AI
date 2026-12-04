import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Info,
  KeyRound,
  Link2,
  ListChecks,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ScoreGauge } from '../components/ScoreGauge';
import { useAuth } from '../context/AuthContext';
import { SAFETY_CHECKLIST_ITEMS } from '../data/safetyChecklist';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { evaluatePasswordLocally } from '../utils/passwordEducator';
import { analyzePhishingMessage, PhishingAnalysisResult } from '../utils/phishingAnalyzer';
import { inspectUrlSafely, UrlEducationResult } from '../utils/urlEducator';

type ToolTab = 'phishing' | 'password' | 'url' | 'score';

const PHISHING_SAMPLES = [
  {
    label: 'Account Suspension SMS',
    text: 'URGENT: Your campus portal account will be suspended within 2 hours due to unusual activity. Re-authenticate immediately at http://campus-login-verify.example/auth and enter your OTP verification code.',
  },
  {
    label: 'Gift Card Impersonation',
    text: 'Hi, this is Dr. Mehta from a new number. I am in a board meeting—please purchase 2 gift cards urgently and reply with the codes right now. I will reimburse you tonight.',
  },
  {
    label: 'Neutral Meeting Note',
    text: 'Reminder: Our Cybersecurity Club workshop meets Thursday at 4:00 PM in Lab 204. Bring your laptop for the group discussion.',
  },
];

const URL_SAMPLES = [
  'http://198.51.100.24/portal-verify/login',
  'https://accounts-google.com.security-check.example/signin',
  'https://bit.ly/campus-prize-claim',
  'https://university-library.edu/resources/guide',
];

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as ToolTab) || 'phishing';
  const [activeTab, setActiveTab] = useState<ToolTab>(
    ['phishing', 'password', 'url', 'score'].includes(initialTab) ? initialTab : 'phishing'
  );

  useEffect(() => {
    const param = searchParams.get('tab') as ToolTab | null;
    if (param && ['phishing', 'password', 'url', 'score'].includes(param)) {
      setActiveTab(param);
    }
  }, [searchParams]);

  const switchTab = (tab: ToolTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Tool A: Phishing Awareness Analyzer state
  const [messageInput, setMessageInput] = useState('');
  const [phishingResult, setPhishingResult] = useState<PhishingAnalysisResult | null>(null);
  const [phishingError, setPhishingError] = useState<string | null>(null);

  const handleAnalyzeMessage = () => {
    if (!messageInput.trim()) {
      setPhishingError('Enter or load a sample message first.');
      setPhishingResult(null);
      return;
    }
    setPhishingError(null);
    setPhishingResult(analyzePhishingMessage(messageInput));
  };

  // Tool B: Password Strength Educator state (pure local memory, never logged or saved)
  const [samplePassword, setSamplePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const passwordResult = useMemo(() => evaluatePasswordLocally(samplePassword), [samplePassword]);

  // Tool C: URL Safety Educator state
  const [urlInput, setUrlInput] = useState('');
  const [urlResult, setUrlResult] = useState<UrlEducationResult | null>(null);

  const handleInspectUrl = (candidate?: string) => {
    const target = typeof candidate === 'string' ? candidate : urlInput;
    if (typeof candidate === 'string') setUrlInput(candidate);
    setUrlResult(inspectUrlSafely(target));
  };

  // Tool D: Cyber Safety Score Checklist state
  const { firebaseUser } = useAuth();
  const { checklistItems, safetyScore, toggleChecklistItem, saving } =
    useLearningProgress();

  const missingRecommendations = useMemo(
    () => SAFETY_CHECKLIST_ITEMS.filter((item) => !checklistItems.includes(item.id)),
    [checklistItems]
  );

  const tabs: { id: ToolTab; label: string; icon: typeof Search }[] = [
    { id: 'phishing', label: 'Phishing Analyzer', icon: Search },
    { id: 'password', label: 'Password Educator', icon: KeyRound },
    { id: 'url', label: 'URL Safety Educator', icon: Link2 },
    { id: 'score', label: 'Cyber Safety Score', icon: ListChecks },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">
          Interactive Security Toolkit
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-50">
          Cybersecurity Educational Tools
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Inspect suspicious messages, evaluate sample password structure locally, analyze URL anatomy safely, and measure your personal cyber safety habits.
        </p>
      </div>

      {/* Segmented Control Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#0B1221] border border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TOOL A: PHISHING AWARENESS ANALYZER */}
      {activeTab === 'phishing' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-semibold text-slate-50">
                Phishing Awareness Analyzer
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Paste a sample email, SMS, or chat message to inspect common manipulation cues, urgency wording, OTP requests, payment demands, and URL anomalies.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PHISHING_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setMessageInput(sample.text);
                    setPhishingError(null);
                    setPhishingResult(analyzePhishingMessage(sample.text));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors cursor-pointer"
                >
                  Load: {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 flex items-start gap-3 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              <strong>Educational Heuristic Notice:</strong> This analyzer checks for common social engineering patterns locally in your browser. It is not a real antivirus or guaranteed phishing detector, and zero warnings never certifies a message as safe.
            </p>
          </div>

          <div className="space-y-3">
            <label htmlFor="phishing-input" className="block text-sm font-medium text-slate-200">
              Sample Message Text
            </label>
            <textarea
              id="phishing-input"
              rows={5}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Paste a suspicious email or SMS sample here (avoid including private personal data)..."
              className="w-full rounded-xl border border-slate-800 bg-[#060B16] p-4 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
            {phishingError && <p className="text-xs text-rose-400">{phishingError}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleAnalyzeMessage}
                className="px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                Analyze Message Cues
              </button>
              {messageInput && (
                <button
                  type="button"
                  onClick={() => {
                    setMessageInput('');
                    setPhishingResult(null);
                    setPhishingError(null);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 text-sm hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {phishingResult && (
            <div className="pt-6 border-t border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {phishingResult.indicators.length > 0 ? (
                    <ShieldAlert className="w-5 h-5 text-amber-400" />
                  ) : (
                    <Info className="w-5 h-5 text-cyan-400" />
                  )}
                  <h3 className="text-base font-display font-semibold text-slate-100">
                    {phishingResult.riskBand}
                  </h3>
                </div>
                <p className="text-xs font-mono text-slate-400 tabular-nums">
                  {phishingResult.indicators.length} indicator(s) flagged · {phishingResult.characterCount} chars
                </p>
              </div>

              {phishingResult.indicators.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#060B16] p-5 text-sm text-slate-300 space-y-2">
                  <p className="font-medium text-slate-100">
                    No common urgency, OTP, payment, or URL anomalies matched our educational rules.
                  </p>
                  <p className="text-xs text-amber-300">{phishingResult.disclaimer}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {phishingResult.indicators.map((ind) => (
                    <div
                      key={ind.id}
                      className="rounded-xl border border-slate-800 bg-[#060B16] p-5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-100">{ind.title}</span>
                        <span
                          className={`text-xs font-medium ${
                            ind.severity === 'high' ? 'text-rose-400' : 'text-amber-300'
                          }`}
                        >
                          {ind.category} · {ind.severity === 'high' ? 'High Concern' : 'Elevated Concern'}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-cyan-300 break-all">
                        Matched: {ind.matchedEvidence}
                      </p>
                      <p className="text-sm text-slate-300 leading-relaxed">{ind.whyItMatters}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl border border-slate-800 bg-[#060B16] p-5 space-y-2.5">
                <h4 className="text-sm font-semibold text-slate-100">Recommended Safe Next Steps</h4>
                <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                  {phishingResult.safeNextSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                <p className="pt-2 text-xs text-slate-400">{phishingResult.disclaimer}</p>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TOOL B: PASSWORD STRENGTH EDUCATOR */}
      {activeTab === 'password' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-display font-semibold text-slate-50">
              Password Strength Educator
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Explore how length and character diversity improve resistance to guessing and automated cracking.
            </p>
          </div>

          <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-4 flex items-start gap-3 text-xs text-rose-200">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p>
              <strong>Important Privacy Warning:</strong> Never enter your real passwords here. Use a fictional sample only. All evaluation runs 100% locally in browser memory—nothing is sent to Firebase, saved, or logged.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="sample-password" className="block text-sm font-medium text-slate-200">
              Fictional Sample Password
            </label>
            <div className="relative">
              <input
                id="sample-password"
                type={showPassword ? 'text' : 'password'}
                value={samplePassword}
                onChange={(e) => setSamplePassword(e.target.value)}
                autoComplete="off"
                placeholder="Type a fictional passphrase (e.g. Purple-Cedar-49-Harbor!)"
                className="w-full rounded-xl border border-slate-800 bg-[#060B16] pl-4 pr-24 py-3 text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                aria-label={showPassword ? 'Hide sample password' : 'Show sample password'}
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
          </div>

          {/* Strength Meter */}
          <div className="rounded-xl border border-slate-800 bg-[#060B16] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400">Local Structural Assessment</p>
                <p className="text-lg font-display font-semibold text-slate-100">
                  {passwordResult.strengthLabel}
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <p className="text-xs text-slate-400">Character Count</p>
                <p className="text-lg font-semibold text-cyan-300">{passwordResult.length} chars</p>
              </div>
            </div>

            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  passwordResult.scorePercent >= 75
                    ? 'bg-emerald-400'
                    : passwordResult.scorePercent >= 48
                    ? 'bg-cyan-400'
                    : 'bg-amber-400'
                }`}
                style={{ width: `${passwordResult.scorePercent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
              {[
                { label: '12+ characters', ok: passwordResult.checks.minLength12 },
                { label: 'Lowercase (a-z)', ok: passwordResult.checks.hasLowercase },
                { label: 'Uppercase (A-Z)', ok: passwordResult.checks.hasUppercase },
                { label: 'Digit (0-9)', ok: passwordResult.checks.hasNumber },
                { label: 'Symbol (!@#)', ok: passwordResult.checks.hasSymbol },
                { label: 'No common pattern', ok: passwordResult.checks.noCommonPattern },
              ].map((check) => (
                <div
                  key={check.label}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                    check.ok
                      ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'
                      : 'border-slate-800 bg-[#0B1221] text-slate-400'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{check.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-100">Improvement Suggestions</h3>
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {passwordResult.suggestions.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* TOOL C: URL SAFETY EDUCATOR */}
      {activeTab === 'url' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-semibold text-slate-50">
                URL Safety Educator
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Inspect URL syntax, hostnames, subdomain deception, and HTTPS limitations safely without opening or fetching the link.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {URL_SAMPLES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleInspectUrl(sample)}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors cursor-pointer truncate max-w-[220px]"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enter a URL to inspect (e.g. https://accounts-verify.example/login)"
              aria-label="URL to inspect"
              className="flex-1 rounded-xl border border-slate-800 bg-[#060B16] px-4 py-3 text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="button"
              onClick={() => handleInspectUrl()}
              className="px-5 py-3 rounded-xl bg-cyan-500 text-slate-950 text-sm font-semibold hover:bg-cyan-400 transition-colors whitespace-nowrap cursor-pointer"
            >
              Inspect URL Structure
            </button>
          </div>

          {urlResult && (
            <div className="pt-6 border-t border-slate-800 space-y-6">
              {!urlResult.validFormat ? (
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-4 text-sm text-rose-200 flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{urlResult.errorMessage}</span>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-xl border border-slate-800 bg-[#060B16] p-4">
                      <p className="text-xs text-slate-400">Protocol</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                        {urlResult.normalizedProtocol}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#060B16] p-4">
                      <p className="text-xs text-slate-400">Target Hostname</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-cyan-300 break-all">
                        {urlResult.hostname}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#060B16] p-4">
                      <p className="text-xs text-slate-400">Path</p>
                      <p className="mt-1 font-mono text-sm text-slate-200 break-all">
                        {urlResult.pathname}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Structural Observations
                    </h3>
                    {urlResult.warnings.map((w) => (
                      <div
                        key={w.id}
                        className="rounded-xl border border-slate-800 bg-[#060B16] p-4 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                            {w.severity === 'high' ? (
                              <ShieldAlert className="w-4 h-4 text-rose-400" />
                            ) : w.severity === 'elevated' ? (
                              <AlertTriangle className="w-4 h-4 text-amber-400" />
                            ) : (
                              <Globe className="w-4 h-4 text-cyan-400" />
                            )}
                            {w.title}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              w.severity === 'high'
                                ? 'text-rose-400'
                                : w.severity === 'elevated'
                                ? 'text-amber-300'
                                : 'text-cyan-300'
                            }`}
                          >
                            {w.severity === 'high'
                              ? 'High Warning'
                              : w.severity === 'elevated'
                              ? 'Caution'
                              : 'Protocol Note'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300">{w.detail}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="rounded-xl border border-slate-800 bg-[#060B16] p-5 space-y-2 text-xs text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-slate-100">Understanding HTTPS Limitations:</strong>{' '}
                  {urlResult.httpsLimitationNote}
                </p>
                <p className="text-slate-400">{urlResult.safetyDisclaimer}</p>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TOOL D: CYBER SAFETY SCORE CHECKLIST */}
      {activeTab === 'score' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-6 border-b border-slate-800">
            <div className="lg:col-span-8 space-y-2">
              <h2 className="text-xl font-display font-semibold text-slate-50">
                Cyber Safety Score Checklist
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Check the digital safety practices you consistently follow. Your weighted readiness score updates immediately and persists to Firestore when signed in with a verified account.
              </p>
              {!firebaseUser && (
                <p className="text-xs text-cyan-300 pt-1">
                  <Link to="/auth" className="underline hover:text-cyan-200">
                    Sign in
                  </Link>{' '}
                  to save your habit checklist across sessions and display it on your dashboard.
                </p>
              )}
            </div>
            <div className="lg:col-span-4 flex justify-start lg:justify-end">
              <ScoreGauge score={safetyScore} label="Safety Score" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {SAFETY_CHECKLIST_ITEMS.map((item) => {
              const checked = checklistItems.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={saving}
                  onClick={() => void toggleChecklistItem(item.id)}
                  className={`text-left p-4 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                    checked
                      ? 'border-cyan-500/45 bg-cyan-500/10'
                      : 'border-slate-800 bg-[#060B16] hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                      checked
                        ? 'bg-cyan-500 border-cyan-400 text-slate-950'
                        : 'border-slate-600 bg-transparent'
                    }`}
                  >
                    {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-100">{item.title}</span>
                      <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                        +{item.weight}%
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#060B16] p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Priority Recommendations</span>
            </h3>
            {missingRecommendations.length === 0 ? (
              <p className="text-sm text-emerald-300">
                All ten core safety habits are active. Keep reviewing session activity and practicing phishing awareness regularly.
              </p>
            ) : (
              <ul className="space-y-2 text-sm text-slate-300">
                {missingRecommendations.slice(0, 4).map((rec) => (
                  <li key={rec.id} className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono text-xs mt-1">·</span>
                    <span>
                      <strong className="text-slate-100">{rec.category}:</strong> {rec.recommendation}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
