import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { SAFETY_CHECKLIST_ITEMS } from '../data/safetyChecklist';
import { extractFriendlyErrorMessage } from '../firebase/errors';
import { getLearningProgress, saveLearningProgress } from '../services/firestoreService';
import { LearningProgress } from '../types';

export function useLearningProgress() {
  const { firebaseUser } = useAuth();
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guest session state for checklist & simulator without abusing localStorage as a DB substitute
  const [guestChecklist, setGuestChecklist] = useState<string[]>([]);
  const [guestSimulator, setGuestSimulator] = useState<string[]>([]);

  const loadProgress = useCallback(async () => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      setProgress(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getLearningProgress(firebaseUser.uid);
      setProgress(
        data || {
          userId: firebaseUser.uid,
          completedModules: [],
          checklistItems: [],
          simulatorCompleted: [],
          updatedAt: null,
        }
      );
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress]);

  const completedModules = progress?.completedModules ?? [];
  const checklistItems = firebaseUser?.emailVerified
    ? progress?.checklistItems ?? []
    : guestChecklist;
  const simulatorCompleted = firebaseUser?.emailVerified
    ? progress?.simulatorCompleted ?? []
    : guestSimulator;

  const safetyScore = useMemo(() => {
    const selected = new Set(checklistItems);
    return SAFETY_CHECKLIST_ITEMS.reduce(
      (sum, item) => (selected.has(item.id) ? sum + item.weight : sum),
      0
    );
  }, [checklistItems]);

  const toggleModuleComplete = useCallback(
    async (moduleId: string) => {
      if (!firebaseUser) {
        throw new Error('Sign in to save completed modules to your personal dashboard.');
      }
      if (!firebaseUser.emailVerified) {
        throw new Error('Verify your email address to persist progress in Firestore.');
      }
      setSaving(true);
      setError(null);
      try {
        const current = progress?.completedModules ?? [];
        const nextModules = current.includes(moduleId)
          ? current.filter((id) => id !== moduleId)
          : [...current, moduleId];

        const saved = await saveLearningProgress(firebaseUser.uid, {
          completedModules: nextModules,
          checklistItems: progress?.checklistItems ?? [],
          simulatorCompleted: progress?.simulatorCompleted ?? [],
        });
        setProgress(saved);
      } catch (err) {
        const msg = extractFriendlyErrorMessage(err);
        setError(msg);
        throw new Error(msg);
      } finally {
        setSaving(false);
      }
    },
    [firebaseUser, progress]
  );

  const toggleChecklistItem = useCallback(
    async (itemId: string) => {
      if (!firebaseUser || !firebaseUser.emailVerified) {
        setGuestChecklist((prev) =>
          prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
        );
        return;
      }
      setSaving(true);
      setError(null);
      try {
        const current = progress?.checklistItems ?? [];
        const nextChecklist = current.includes(itemId)
          ? current.filter((id) => id !== itemId)
          : [...current, itemId];

        const saved = await saveLearningProgress(firebaseUser.uid, {
          completedModules: progress?.completedModules ?? [],
          checklistItems: nextChecklist,
          simulatorCompleted: progress?.simulatorCompleted ?? [],
        });
        setProgress(saved);
      } catch (err) {
        setError(extractFriendlyErrorMessage(err));
      } finally {
        setSaving(false);
      }
    },
    [firebaseUser, progress]
  );

  const markSimulatorScenarioComplete = useCallback(
    async (scenarioId: string) => {
      if (!firebaseUser || !firebaseUser.emailVerified) {
        setGuestSimulator((prev) =>
          prev.includes(scenarioId) ? prev : [...prev, scenarioId]
        );
        return;
      }
      const current = progress?.simulatorCompleted ?? [];
      if (current.includes(scenarioId)) return;

      setSaving(true);
      setError(null);
      try {
        const saved = await saveLearningProgress(firebaseUser.uid, {
          completedModules: progress?.completedModules ?? [],
          checklistItems: progress?.checklistItems ?? [],
          simulatorCompleted: [...current, scenarioId],
        });
        setProgress(saved);
      } catch (err) {
        setError(extractFriendlyErrorMessage(err));
      } finally {
        setSaving(false);
      }
    },
    [firebaseUser, progress]
  );

  return {
    progress,
    completedModules,
    checklistItems,
    simulatorCompleted,
    safetyScore,
    loading,
    saving,
    error,
    reload: loadProgress,
    toggleModuleComplete,
    toggleChecklistItem,
    markSimulatorScenarioComplete,
  };
}
