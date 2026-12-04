import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ScoreGauge } from '../components/ScoreGauge';
import { useAuth } from '../context/AuthContext';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { extractFriendlyErrorMessage } from '../firebase/errors';
import { submitQuizResult } from '../services/firestoreService';

export function QuizPage() {
  const { firebaseUser } = useAuth();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const selectedAnswer = answers[currentQuestion.id];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === QUIZ_QUESTIONS.length;

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  const score = QUIZ_QUESTIONS.reduce((total, q) => {
    return answers[q.id] === q.correctIndex ? total + 1 : total;
  }, 0);
  const percentage = Math.round((score / QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleSubmitQuiz = async () => {
    if (!allAnswered) return;
    setSubmitted(true);
    setSavedNotice(null);
    setSaveError(null);

    if (firebaseUser && firebaseUser.emailVerified) {
      setSaving(true);
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      try {
        await submitQuizResult(firebaseUser.uid, score, QUIZ_QUESTIONS.length, durationSeconds);
        setSavedNotice('Quiz result saved to your personal Firestore dashboard.');
      } catch (err) {
        setSaveError(extractFriendlyErrorMessage(err));
      } finally {
        setSaving(false);
      }
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
    setStartedAt(Date.now());
    setSavedNotice(null);
    setSaveError(null);
  };

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-cyan-400">Assessment Complete</p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-50">
              Your Cyber Awareness Summary
            </h1>
            <p className="text-sm text-slate-300">
              You answered <span className="font-mono font-semibold text-slate-100">{score}</span> out of{' '}
              <span className="font-mono font-semibold text-slate-100">{QUIZ_QUESTIONS.length}</span> questions correctly.
            </p>
            {saving && <p className="text-xs text-cyan-300">Saving result to Firestore...</p>}
            {savedNotice && (
              <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{savedNotice}</span>
              </p>
            )}
            {saveError && (
              <p className="text-xs text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>{saveError}</span>
              </p>
            )}
            {!firebaseUser && (
              <p className="text-xs text-slate-400">
                <Link to="/auth" className="text-cyan-300 underline hover:text-cyan-200">
                  Sign in
                </Link>{' '}
                to save future quiz results to your dashboard.
              </p>
            )}
          </div>
          <ScoreGauge score={percentage} label="Final Score" size={140} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Quiz</span>
          </button>
          {firebaseUser && (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-lg border border-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              View Dashboard History
            </Link>
          )}
        </div>

        {/* Question-by-Question Answer Feedback */}
        <div className="space-y-4">
          <h2 className="text-lg font-display font-semibold text-slate-100">
            Answer Review & Explanations
          </h2>
          {QUIZ_QUESTIONS.map((q, index) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-800 bg-[#0B1221] p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-medium text-slate-100">
                    {index + 1}. {q.prompt}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                      isCorrect ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Correct
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-4 h-4" />
                        Review
                      </>
                    )}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Your answer:{' '}
                  <span className="text-slate-200">{q.options[picked] || 'Not answered'}</span>
                </p>
                {!isCorrect && (
                  <p className="text-xs text-emerald-300">
                    Correct answer: {q.options[q.correctIndex]}
                  </p>
                )}
                <p className="text-xs text-slate-300 pt-1 border-t border-slate-800/80">
                  {q.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">
            Cybersecurity Knowledge Check
          </p>
          <h1 className="text-3xl font-display font-bold text-slate-50">
            Cyber Awareness Quiz
          </h1>
        </div>
        <div className="text-xs font-mono text-slate-300 tabular-nums">
          Question {currentIdx + 1} of {QUIZ_QUESTIONS.length} · {answeredCount} answered
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-200"
          style={{ width: `${((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
        />
      </div>

      {/* Active Question Card */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="text-cyan-300 font-medium">{currentQuestion.category}</span>
          <span className="font-mono tabular-nums">
            0{currentIdx + 1} / {QUIZ_QUESTIONS.length}
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-display font-semibold text-slate-50 leading-snug">
          {currentQuestion.prompt}
        </h2>

        <div className="space-y-3">
          {currentQuestion.options.map((opt, idx) => {
            const isPicked = selectedAnswer === idx;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-xl border transition-colors text-sm leading-relaxed flex items-start gap-3 cursor-pointer ${
                  isPicked
                    ? 'border-cyan-500 bg-cyan-500/12 text-slate-50'
                    : 'border-slate-800 bg-[#060B16] text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md border text-xs font-mono flex items-center justify-center shrink-0 mt-0.5 ${
                    isPicked
                      ? 'border-cyan-400 bg-cyan-500 text-slate-950 font-semibold'
                      : 'border-slate-700 text-slate-400'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback when an option is selected */}
        {selectedAnswer !== undefined && (
          <div
            className={`rounded-xl border p-4 text-xs leading-relaxed ${
              selectedAnswer === currentQuestion.correctIndex
                ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-200'
                : 'border-amber-500/35 bg-amber-950/20 text-amber-200'
            }`}
          >
            <p className="font-semibold mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              {selectedAnswer === currentQuestion.correctIndex
                ? 'Correct insight'
                : `Note: Option ${String.fromCharCode(65 + currentQuestion.correctIndex)} is the safest answer`}
            </p>
            <p>{currentQuestion.explanation}</p>
          </div>
        )}

        {/* Controls */}
        <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-sm text-slate-200 disabled:opacity-40 hover:bg-slate-800 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-3">
            {currentIdx < QUIZ_QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((prev) => Math.min(QUIZ_QUESTIONS.length - 1, prev + 1))}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => void handleSubmitQuiz()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-sm font-semibold disabled:opacity-40 hover:from-cyan-400 hover:to-blue-500 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Finish & Score Quiz</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
