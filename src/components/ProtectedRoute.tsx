import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { firebaseUser, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
          <p className="text-sm">Verifying session permissions...</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-8">
          <div className="flex items-center gap-3 text-amber-400 mb-4">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="text-xl font-display font-semibold text-slate-100">
              Administrator Authorization Required
            </h1>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            Signed in as <span className="font-mono text-slate-100">{firebaseUser.email}</span>. This account does not currently hold administrator privileges in Firestore.
          </p>
          <div className="rounded-xl border border-slate-800 bg-[#060B16] p-4 text-xs text-slate-400 space-y-2 mb-6">
            <p className="font-semibold text-slate-200 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              Secure Provisioning Policy
            </p>
            <p>
              To prevent self-assigned privilege escalation, CyberShield never allows users to promote themselves via client-side signup or profile edits.
            </p>
            <p>
              An administrator must provision your UID (<span className="font-mono text-slate-300">{firebaseUser.uid}</span>) inside the <span className="font-mono text-slate-300">admins</span> collection via Firebase Console or Admin SDK tooling, or sign in with the verified project owner account.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors"
            >
              Return to User Dashboard
            </Link>
            <Link
              to="/"
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
