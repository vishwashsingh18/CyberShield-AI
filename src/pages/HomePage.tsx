import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import { AnimatedShieldEmblem } from '../components/CyberShieldLogo';
import { DEFAULT_LEARNING_MODULES } from '../data/learningModules';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { SIMULATION_SCENARIOS } from '../data/simulations';

const FAQ_ITEMS = [
  {
    q: 'Are CyberShield security tools safe to test without risking my real accounts?',
    a: 'Yes, provided you follow our test guidelines: never enter real passwords or live one-time passcodes. The Password Strength Educator runs strictly inside your browser without sending input to any server, and the URL Safety Educator parses link structure locally without visiting or fetching the destination.',
  },
  {
    q: 'Does the Phishing Awareness Analyzer guarantee a message is safe if no warnings appear?',
    a: 'No. The Phishing Awareness Analyzer is an educational heuristic that highlights common patterns such as artificial urgency, credential requests, and suspicious URL structures. Sophisticated or targeted attacks may avoid obvious wording, so zero matched signals never guarantees safety.',
  },
  {
    q: 'Can I explore the learning modules and security tools without creating an account?',
    a: 'Yes. All seven core cyber safety modules, the interactive security tools, the attack simulator, and the awareness quiz are openly accessible without registration. Signing in unlocks persistent progress tracking, quiz history, and suspicious activity reporting.',
  },
  {
    q: 'How does CyberShield store my dashboard progress and protect my privacy?',
    a: 'Authenticated users have their completed modules, safety habit checklist, quiz scores, and submitted awareness reports stored in Cloud Firestore under least-privilege security rules, ensuring only you (and verified administrators for reports/analytics) can access your records.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01. Learn Threat Patterns',
    title: 'Understand how digital deception works',
    detail:
      'Study concise breakdowns of phishing, social engineering, identity impersonation, fake offers, and two-factor defense with realistic examples.',
  },
  {
    step: '02. Inspect Safely',
    title: 'Practice with interactive educators',
    detail:
      'Test sample messages, examine URL structures without opening links, evaluate fictional password strength locally, and audit daily digital habits.',
  },
  {
    step: '03. Simulate & Measure',
    title: 'Validate readiness under pressure',
    detail:
      'Respond to realistic cyber attack scenarios, complete the 12-question awareness assessment, and track improvement in your dashboard.',
  },
];

export function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/70 bg-grid-slate">
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 right-1/5 w-96 h-96 rounded-full bg-violet-600/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-cyan-300 tracking-wide mb-4">
                CyberShield Digital Safety Platform
              </p>
              <h1 className="font-display font-bold text-slate-50 tracking-tight text-balance text-4xl sm:text-5xl lg:text-6xl leading-[1.08]">
                THINK BEFORE YOU CLICK.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Stay Ahead of Threats. CyberShield equips students and everyday internet users to recognize deceptive messages, inspect suspicious links safely, practice threat responses, and measure real cybersecurity readiness.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-semibold text-sm hover:from-cyan-400 hover:to-blue-500 transition-colors whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/tools"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-700 bg-[#0B1221]/80 text-slate-100 font-medium text-sm hover:border-cyan-500/50 hover:text-cyan-200 transition-colors whitespace-nowrap"
                >
                  <Wrench className="w-4 h-4 text-cyan-400" />
                  <span>Explore Security Tools</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 min-h-[320px] lg:min-h-[420px]">
              <AnimatedShieldEmblem />
            </div>
          </div>

          {/* Grounded Platform Inventory Strip (100% actual curriculum data) */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-800 bg-[#0B1221]/90 p-5">
              <p className="text-xs text-slate-400">Core Curriculum</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-slate-50 tabular-nums">
                {DEFAULT_LEARNING_MODULES.length} Modules
              </p>
              <p className="mt-1 text-xs text-slate-400">Phishing to 2FA defense</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1221]/90 p-5">
              <p className="text-xs text-slate-400">Interactive Toolkit</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-slate-50 tabular-nums">
                4 Security Tools
              </p>
              <p className="mt-1 text-xs text-slate-400">Local-first browser analysis</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1221]/90 p-5">
              <p className="text-xs text-slate-400">Decision Training</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-slate-50 tabular-nums">
                {SIMULATION_SCENARIOS.length} Scenarios
              </p>
              <p className="mt-1 text-xs text-slate-400">Realistic attack simulations</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1221]/90 p-5">
              <p className="text-xs text-slate-400">Readiness Check</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-slate-50 tabular-nums">
                {QUIZ_QUESTIONS.length} Questions
              </p>
              <p className="mt-1 text-xs text-slate-400">Timed & scored evaluation</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">Interactive Capabilities</p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-50 text-balance">
            Practical tools built to turn awareness into daily habit
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Large Marquee Card 1 */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#0B1221] overflow-hidden grid grid-cols-1 md:grid-cols-2 items-stretch">
            <div className="p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-cyan-300 mb-3">
                  <Search className="w-5 h-5" />
                  <span className="text-xs font-medium">Educational Heuristics</span>
                </div>
                <h3 className="text-xl font-display font-semibold text-slate-50">
                  Phishing & URL Safety Educators
                </h3>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  Paste suspicious message samples or web links to inspect urgency cues, credential harvesting requests, disguised subdomains, and HTTPS limitations without ever visiting external URLs.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  to="/tools"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                >
                  <span>Launch Security Tools</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="relative min-h-[240px] bg-[#080F1E]">
              <img
                src="/src/assets/images/threat_phishing_brief_1796409690507.jpg"
                alt="Smartphone and hardware security key representing phishing defense"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060B16]/60 via-transparent to-transparent" />
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-blue-400 mb-3">
                <Target className="w-5 h-5" />
                <span className="text-xs font-medium">Scenario Training</span>
              </div>
              <h3 className="text-xl font-display font-semibold text-slate-50">
                Cyber Attack Simulator
              </h3>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                Practice responding to fake prize traps, spoofed OTP phone calls, urgent faculty payment scams, and MFA push bombing before encountering them in real life.
              </p>
            </div>
            <div className="mt-6">
              <Link
                to="/simulator"
                className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                <span>Start Simulation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 3 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-violet-400 mb-3">
                <Lock className="w-5 h-5" />
                <span className="text-xs font-medium">Local-Only Check</span>
              </div>
              <h3 className="text-xl font-display font-semibold text-slate-50">
                Password & Cyber Safety Score
              </h3>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                Evaluate sample password structure strictly inside your browser and audit ten essential digital habits to generate your personal readiness percentage.
              </p>
            </div>
            <div className="mt-6">
              <Link
                to="/tools?tab=password"
                className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                <span>Check Readiness Score</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Large Marquee Card 4 */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#0B1221] overflow-hidden grid grid-cols-1 md:grid-cols-2 items-stretch">
            <div className="relative min-h-[240px] bg-[#080F1E] order-2 md:order-1">
              <img
                src="/src/assets/images/threat_auth_vault_1796409689607.jpg"
                alt="Anodized cryptographic vault hardware and sapphire prism"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060B16]/60 via-transparent to-transparent" />
            </div>
            <div className="p-7 flex flex-col justify-between order-1 md:order-2">
              <div>
                <div className="flex items-center gap-2.5 text-cyan-300 mb-3">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-xs font-medium">Verified Persistence</span>
                </div>
                <h3 className="text-xl font-display font-semibold text-slate-50">
                  Cyber Quiz & Personal Dashboard
                </h3>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  Test your knowledge across 12 multi-topic questions, review answer explanations, track quiz score history in Firestore, and submit suspicious activity awareness reports.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link
                  to="/quiz"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                >
                  <span>Take Awareness Quiz</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cyber Threat Awareness Section */}
      <section className="border-y border-slate-800/70 bg-[#080F1E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">Threat Landscape</p>
              <h2 className="text-3xl font-display font-bold text-slate-50 text-balance">
                Why everyday awareness is the first defensive boundary
              </h2>
            </div>
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse All {DEFAULT_LEARNING_MODULES.length} Modules</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-6">
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <ShieldAlert className="w-5 h-5" />
                <span className="text-xs font-medium">Deception & Urgency</span>
              </div>
              <h3 className="text-lg font-display font-semibold text-slate-100">
                Phishing bypasses technical locks by persuading people
              </h3>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                Attackers impersonate university portals, banks, or faculty members with urgent account-suspension warnings so targets enter passwords on lookalike pages before checking the domain.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-6">
              <div className="flex items-center gap-2 text-cyan-400 mb-3">
                <Lock className="w-5 h-5" />
                <span className="text-xs font-medium">Credential Reuse</span>
              </div>
              <h3 className="text-lg font-display font-semibold text-slate-100">
                One reused password exposes every linked account
              </h3>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                Automated credential-stuffing bots replay passwords leaked from minor websites across email inboxes and financial accounts. Unique passphrases and app/passkey 2FA stop cascading takeovers.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-6">
              <div className="flex items-center gap-2 text-violet-400 mb-3">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-xs font-medium">Verification Habit</span>
              </div>
              <h3 className="text-lg font-display font-semibold text-slate-100">
                Out-of-band checks neutralize social engineering
              </h3>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                Refusing to read OTPs aloud, navigating only through trusted bookmarks, and confirming urgent payment requests via saved contact channels defeat caller-ID and chat impersonation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How CyberShield Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">How CyberShield Works</p>
          <h2 className="text-3xl font-display font-bold text-slate-50 text-balance">
            Three structured stages from recognition to readiness
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step} className="rounded-xl border border-slate-800 bg-[#0B1221] p-6">
              <p className="text-sm font-mono text-cyan-300 font-medium">{item.step}</p>
              <h3 className="mt-3 text-lg font-display font-semibold text-slate-100">{item.title}</h3>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-slate-800/70 bg-[#080F1E]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="mb-10">
            <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">Questions & Transparency</p>
            <h2 className="text-3xl font-display font-bold text-slate-50">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={faq.q}
                  className="rounded-xl border border-slate-800 bg-[#0B1221] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-medium text-slate-100">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-cyan-300' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
