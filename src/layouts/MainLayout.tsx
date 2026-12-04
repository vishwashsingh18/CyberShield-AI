import React from 'react';
import { AlertTriangle, WifiOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../firebase/config';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { firestoreOffline, authSyncError } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#060B16] text-slate-100">
      <Navbar />

      {!isFirebaseConfigured && (
        <div className="border-b border-amber-500/30 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200">
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Firebase configuration is missing. Set <code className="font-mono">firebase-applet-config.json</code> or <code className="font-mono">VITE_FIREBASE_*</code> variables to enable authentication and Firestore persistence.
            </span>
          </div>
        </div>
      )}

      {firestoreOffline && (
        <div className="border-b border-amber-500/30 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200">
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Firestore appears offline or unreachable. Check network connectivity and project configuration.
            </span>
          </div>
        </div>
      )}

      {authSyncError && (
        <div className="border-b border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200">
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{authSyncError}</span>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
