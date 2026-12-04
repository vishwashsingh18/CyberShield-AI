import { Link } from 'react-router-dom';
import { CyberShieldMark } from './CyberShieldLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#050912]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800/70">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-display font-bold text-slate-100">
              <CyberShieldMark className="w-6 h-6" />
              <span>CyberShield</span>
            </Link>
            <p className="text-sm text-slate-400 mt-3 max-w-md leading-relaxed">
              Think Before You Click. Stay Ahead of Threats. An interactive digital safety and cybersecurity awareness platform designed for students and everyday internet users.
            </p>
            <p className="text-xs text-slate-500 mt-4 max-w-md">
              Educational heuristics and simulations only. CyberShield does not replace endpoint antivirus software and never collects real passwords or one-time passcodes.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Platform</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/learn" className="hover:text-cyan-300 transition-colors">
                  Learn Cyber Safety
                </Link>
              </li>
              <li>
                <Link to="/tools" className="hover:text-cyan-300 transition-colors">
                  Security Tools
                </Link>
              </li>
              <li>
                <Link to="/simulator" className="hover:text-cyan-300 transition-colors">
                  Attack Simulator
                </Link>
              </li>
              <li>
                <Link to="/quiz" className="hover:text-cyan-300 transition-colors">
                  Awareness Quiz
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Account & Governance</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-cyan-300 transition-colors">
                  About CyberShield
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-cyan-300 transition-colors">
                  Sign In / Register
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-cyan-300 transition-colors">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-cyan-300 transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CyberShield Cybersecurity Awareness Platform.</p>
          <p>Built for digital safety education · Never enter real passwords or OTPs in training tools.</p>
        </div>
      </div>
    </footer>
  );
}
