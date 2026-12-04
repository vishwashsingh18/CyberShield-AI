import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_LEARNING_MODULES } from '../data/learningModules';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { getPublishedLearningModules } from '../services/firestoreService';
import { LearningModule } from '../types';

export function LearnPage() {
  const { firebaseUser } = useAuth();
  const { completedModules, toggleModuleComplete, saving } = useLearningProgress();

  const [firestoreModules, setFirestoreModules] = useState<LearningModule[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeId, setActiveId] = useState<string>(DEFAULT_LEARNING_MODULES[0].id);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getPublishedLearningModules()
      .then((mods) => {
        if (active) setFirestoreModules(mods);
      })
      .catch(() => {
        // Fallback smoothly to built-in curriculum if Firestore list has no published modules yet
      });
    return () => {
      active = false;
    };
  }, []);

  const modules = useMemo(() => {
    const merged = new Map<string, LearningModule>();
    for (const mod of DEFAULT_LEARNING_MODULES) {
      merged.set(mod.id, mod);
    }
    for (const mod of firestoreModules) {
      merged.set(mod.id, mod);
    }
    return Array.from(merged.values());
  }, [firestoreModules]);

  const categories = useMemo(() => {
    const cats = new Set<string>(['All']);
    modules.forEach((m) => cats.add(m.category));
    return Array.from(cats);
  }, [modules]);

  const filteredModules = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return modules.filter((m) => {
      const catMatch = selectedCategory === 'All' || m.category === selectedCategory;
      const textMatch =
        !term ||
        m.title.toLowerCase().includes(term) ||
        m.summary.toLowerCase().includes(term) ||
        m.explanation.toLowerCase().includes(term);
      return catMatch && textMatch;
    });
  }, [modules, selectedCategory, searchTerm]);

  const activeModule =
    modules.find((m) => m.id === activeId) || filteredModules[0] || modules[0];

  const isCompleted = activeModule ? completedModules.includes(activeModule.id) : false;

  const handleToggleComplete = async () => {
    if (!activeModule) return;
    setFeedback(null);
    try {
      await toggleModuleComplete(activeModule.id);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to update module progress.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-800">
        <div>
          <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">
            Public Cyber Safety Curriculum
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-50">
            Learn Cyber Safety
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Open-access training modules covering phishing, social engineering, impersonation, fake offers, unsafe downloads, credential hygiene, and two-factor authentication.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300 font-mono tabular-nums">
          <span>{modules.length} Modules Available</span>
          {firebaseUser && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-cyan-300">
                {completedModules.length} / {modules.length} Completed
              </span>
            </>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0B1221] border border-slate-800">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search topics..."
            aria-label="Search learning modules"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-800 bg-[#0B1221] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Master-Detail Learning Workspace */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Module List */}
        <div className="lg:col-span-4 space-y-2.5">
          {filteredModules.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-6 text-sm text-slate-400">
              No modules match your current filter. Try clearing the search field.
            </div>
          ) : (
            filteredModules.map((mod, idx) => {
              const selected = activeModule?.id === mod.id;
              const done = completedModules.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setActiveId(mod.id);
                    setFeedback(null);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    selected
                      ? 'border-cyan-500/60 bg-[#0E182D]'
                      : 'border-slate-800 bg-[#0B1221] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1.5">
                    <span>
                      0{idx + 1}. {mod.category} · {mod.readMinutes} min read
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Done
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-display font-semibold text-slate-100">
                    {mod.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400 line-clamp-2">{mod.summary}</p>
                </button>
              );
            })
          )}
        </div>

        {/* Module Reader */}
        {activeModule && (
          <article className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-800">
              <div>
                <p className="text-xs text-cyan-300 font-medium">
                  {activeModule.category} · {activeModule.readMinutes} min read
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-slate-50">
                  {activeModule.title}
                </h2>
              </div>

              {firebaseUser ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleToggleComplete()}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompleted
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25'
                      : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isCompleted ? 'Completed' : 'Mark Completed'}</span>
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span>Sign In to Track Progress</span>
                </Link>
              )}
            </div>

            {feedback && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3.5 text-xs text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            {/* Simple Explanation */}
            <section className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-100">Simple Explanation</h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {activeModule.explanation}
              </p>
            </section>

            {/* Warning Signs */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-amber-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Warning Signs to Watch For</span>
              </h3>
              <ul className="space-y-2.5">
                {activeModule.warningSigns.map((sign) => (
                  <li
                    key={sign}
                    className="rounded-xl border border-slate-800 bg-[#060B16] px-4 py-3 text-sm text-slate-300"
                  >
                    {sign}
                  </li>
                ))}
              </ul>
            </section>

            {/* Realistic Fictional Example */}
            <section className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-100">Realistic Fictional Example</h3>
              <div className="rounded-xl border border-cyan-500/25 bg-[#060B16] p-5 text-sm text-slate-200 leading-relaxed">
                {activeModule.exampleScenario}
              </div>
            </section>

            {/* Prevention Tips */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Prevention Tips</span>
              </h3>
              <ul className="space-y-2.5">
                {activeModule.preventionTips.map((tip) => (
                  <li
                    key={tip}
                    className="rounded-xl border border-slate-800 bg-[#060B16] px-4 py-3 text-sm text-slate-300"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
