import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SIMULATION_SCENARIOS } from '../data/simulations';
import { useLearningProgress } from '../hooks/useLearningProgress';

export function SimulatorPage() {
  const { firebaseUser } = useAuth();
  const { simulatorCompleted, markSimulatorScenarioComplete } = useLearningProgress();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  const scenario = SIMULATION_SCENARIOS[currentIndex];
  const chosenOptionId = selectedOptions[scenario.id];
  const chosenOption = scenario.options.find((o) => o.id === chosenOptionId) || null;

  const answeredCount = Object.keys(selectedOptions).length;
  const safeScore = SIMULATION_SCENARIOS.reduce((sum, sc) => {
    const picked = sc.options.find((o) => o.id === selectedOptions[sc.id]);
    return picked?.isSafe ? sum + 1 : sum;
  }, 0);

  const handleSelectOption = async (optionId: string) => {
    setSelectedOptions((prev) => ({ ...prev, [scenario.id]: optionId }));
    await markSimulatorScenarioComplete(scenario.id);
  };

  const handleReset = () => {
    setSelectedOptions({});
    setCurrentIndex(0);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">
            Educational Decision Training
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-50">
            Cyber Attack Simulator
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Practice evaluating realistic deceptive scenarios—from fake verification alerts to OTP voice scams—and choose the safest response. Simulation scenarios are strictly educational.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-slate-300">
            Session Safe Choices: {safeScore} / {SIMULATION_SCENARIOS.length}
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Scenario Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {SIMULATION_SCENARIOS.map((item, idx) => {
          const isActive = idx === currentIndex;
          const picked = item.options.find((o) => o.id === selectedOptions[item.id]);
          const previouslyDone = simulatorCompleted.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                isActive
                  ? 'border-cyan-500/60 bg-[#0E182D]'
                  : 'border-slate-800 bg-[#0B1221] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
                <span>0{idx + 1}</span>
                {picked ? (
                  picked.isSafe ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  )
                ) : previouslyDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                ) : null}
              </div>
              <p className="text-xs font-medium text-slate-100 line-clamp-2">{item.title}</p>
            </button>
          );
        })}
      </div>

      {/* Active Scenario Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Simulated Message / Threat Preview */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-cyan-300 font-medium">
              <Target className="w-4 h-4" />
              Scenario 0{currentIndex + 1} · {scenario.channel}
            </span>
            <span>Educational Simulation</span>
          </div>

          <h2 className="text-xl font-display font-semibold text-slate-50">{scenario.title}</h2>

          <div className="rounded-xl border border-slate-800 bg-[#060B16] p-5 space-y-3">
            <div className="pb-3 border-b border-slate-800 text-xs">
              <span className="text-slate-400">From: </span>
              <span className="font-mono text-slate-200 break-all">{scenario.senderLabel}</span>
            </div>
            <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
              {scenario.previewMessage}
            </p>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-slate-400">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>{scenario.contextHint}</p>
          </div>
        </div>

        {/* Decision Deck & Feedback */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-7 space-y-4">
            <h3 className="text-base font-display font-semibold text-slate-100">
              Choose the safest response
            </h3>

            <div className="space-y-3">
              {scenario.options.map((opt) => {
                const isSelected = chosenOptionId === opt.id;
                let borderStyle = 'border-slate-800 bg-[#060B16] hover:border-slate-700';
                if (isSelected) {
                  borderStyle = opt.isSafe
                    ? 'border-emerald-500/50 bg-emerald-950/25'
                    : 'border-rose-500/50 bg-rose-950/25';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => void handleSelectOption(opt.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors text-sm text-slate-200 leading-relaxed cursor-pointer ${borderStyle}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {chosenOption && (
            <div
              className={`rounded-2xl border p-6 space-y-3 ${
                chosenOption.isSafe
                  ? 'border-emerald-500/40 bg-emerald-950/20'
                  : 'border-rose-500/40 bg-rose-950/20'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {chosenOption.isSafe ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                )}
                <h4 className="text-base font-display font-semibold text-slate-100">
                  {chosenOption.verdictTitle}
                </h4>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{chosenOption.explanation}</p>
              <div className="pt-2 border-t border-slate-800/70 text-xs text-slate-300">
                <strong className="text-slate-100">Recommended Action: </strong>
                {chosenOption.recommendedAction}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {currentIndex < SIMULATION_SCENARIOS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition-colors cursor-pointer"
                  >
                    <span>Next Scenario</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <Link
                    to="/quiz"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition-colors"
                  >
                    <span>Proceed to Cyber Quiz</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}

                {!firebaseUser && answeredCount > 0 && (
                  <Link to="/auth" className="text-xs text-cyan-300 underline hover:text-cyan-200">
                    Sign in to save progress
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
