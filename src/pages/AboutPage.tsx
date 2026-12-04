import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Lock, Shield, Target } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Header & Visual */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-cyan-400 tracking-wide mb-2">About CyberShield</p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-50 text-balance">
            Empowering everyday digital confidence through hands-on security education
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            CyberShield was engineered as an Innovation Carnival full-stack platform to bridge the gap between abstract cybersecurity advice and real-world decision making. Instead of static PDFs, learners analyze realistic threat patterns, test fictional examples safely, and track measurable progress.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors"
            >
              <span>Explore Curriculum</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-700 text-slate-100 text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <span>Try Security Tools</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 min-h-[260px] rounded-2xl overflow-hidden border border-slate-800 bg-[#0B1221] relative">
          <img
            src="/src/assets/images/about_security_lab_1796409690538.jpg"
            alt="CyberShield modern university cybersecurity research lab"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060B16]/75 via-transparent to-transparent" />
        </div>
      </section>

      {/* Mission, Vision, Objectives */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6">
          <div className="flex items-center gap-2.5 text-cyan-300 mb-3">
            <Target className="w-5 h-5" />
            <h2 className="text-lg font-display font-semibold text-slate-100">Project Purpose</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Reduce student and everyday user vulnerability to phishing, credential theft, impersonation scams, and unsafe downloads by making practical threat-recognition training accessible to everyone.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6">
          <div className="flex items-center gap-2.5 text-blue-400 mb-3">
            <Shield className="w-5 h-5" />
            <h2 className="text-lg font-display font-semibold text-slate-100">Mission</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Deliver clear, honest, interactive cybersecurity tools and simulations that teach users why threats work and exactly how to verify suspicious requests before clicking or sharing sensitive data.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6">
          <div className="flex items-center gap-2.5 text-violet-400 mb-3">
            <Eye className="w-5 h-5" />
            <h2 className="text-lg font-display font-semibold text-slate-100">Vision</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Foster campuses and digital communities where checking link domains, protecting one-time passcodes, and enabling strong two-factor authentication become second nature.
          </p>
        </div>
      </section>

      {/* Digital Awareness Objectives & Security Limitations */}
      <section className="rounded-2xl border border-slate-800 bg-[#0B1221] p-8 space-y-6">
        <div className="flex items-center gap-2.5 text-cyan-300">
          <Lock className="w-5 h-5" />
          <h2 className="text-xl font-display font-semibold text-slate-50">
            Security Architecture & Educational Boundaries
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-300 leading-relaxed">
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-100">Core Digital Awareness Objectives</h3>
            <ul className="space-y-2 list-disc list-inside text-slate-300">
              <li>Identify urgency, impersonation, and credential-harvesting patterns in messages.</li>
              <li>Understand why HTTPS encryption does not guarantee site legitimacy.</li>
              <li>Adopt unique passphrases, password managers, and phishing-resistant 2FA.</li>
              <li>Respond calmly to OTP phone scams, fake offers, and MFA push bombing.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-slate-100">Explicit Security Guarantees & Limitations</h3>
            <ul className="space-y-2 list-disc list-inside text-slate-300">
              <li>Password checks execute strictly in local memory—never transmitted, saved, or logged.</li>
              <li>URL inspections parse text syntax safely without fetching or visiting target servers.</li>
              <li>Heuristic phishing checks are educational guides and never certify unknown messages as safe.</li>
              <li>User records in Firestore are protected by least-privilege rules and verified authentication.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
