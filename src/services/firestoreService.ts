import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import {
  LearningModule,
  LearningProgress,
  QuizResult,
  ReportCategory,
  ReportStatus,
  SecurityReport,
  UserProfile,
} from '../types';
import { BLUEPRINT_LIMITS, boundStringArray, isValidBlueprintId, sanitizeText } from '../utils/validation';

const BOOTSTRAPPED_ADMIN_EMAIL = 'vishwassingh474@gmail.com';

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    // Non-admin users or missing docs fall back safely to false
    return false;
  }
}

export async function ensureUserProfile(user: User): Promise<UserProfile | null> {
  if (!user.emailVerified || !user.email) {
    return null;
  }
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        email: data.email,
        role: data.role,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    }

    const displayName = sanitizeText(
      user.displayName || user.email.split('@')[0] || 'CyberShield Learner',
      BLUEPRINT_LIMITS.DISPLAY_NAME_MAX
    );

    await setDoc(ref, {
      uid: user.uid,
      displayName,
      email: sanitizeText(user.email, BLUEPRINT_LIMITS.EMAIL_MAX),
      role: 'user',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const createdSnap = await getDoc(ref);
    const created = createdSnap.data();
    return {
      uid: user.uid,
      displayName: created?.displayName || displayName,
      email: created?.email || user.email,
      role: created?.role || 'user',
      createdAt: toDate(created?.createdAt),
      updatedAt: toDate(created?.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserDisplayName(uid: string, rawName: string): Promise<void> {
  const cleanName = sanitizeText(rawName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
  if (cleanName.length < BLUEPRINT_LIMITS.DISPLAY_NAME_MIN) {
    throw new Error('Display name must contain at least 1 character.');
  }
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: cleanName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getLearningProgress(uid: string): Promise<LearningProgress | null> {
  const path = `learningProgress/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'learningProgress', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      userId: data.userId,
      completedModules: Array.isArray(data.completedModules) ? data.completedModules : [],
      checklistItems: Array.isArray(data.checklistItems) ? data.checklistItems : [],
      simulatorCompleted: Array.isArray(data.simulatorCompleted) ? data.simulatorCompleted : [],
      updatedAt: toDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveLearningProgress(
  uid: string,
  progress: Omit<LearningProgress, 'userId' | 'updatedAt'>
): Promise<LearningProgress> {
  const path = `learningProgress/${uid}`;
  const ref = doc(db, 'learningProgress', uid);
  const completedModules = boundStringArray(progress.completedModules);
  const checklistItems = boundStringArray(progress.checklistItems);
  const simulatorCompleted = boundStringArray(progress.simulatorCompleted);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        completedModules,
        checklistItems,
        simulatorCompleted,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        completedModules,
        checklistItems,
        simulatorCompleted,
        updatedAt: serverTimestamp(),
      });
    }
    return {
      userId: uid,
      completedModules,
      checklistItems,
      simulatorCompleted,
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitQuizResult(
  uid: string,
  score: number,
  totalQuestions: number,
  durationSeconds: number
): Promise<QuizResult> {
  const safeTotal = Math.max(1, Math.min(50, Math.round(totalQuestions)));
  const safeScore = Math.max(0, Math.min(safeTotal, Math.round(score)));
  const safePct = Math.round((safeScore / safeTotal) * 100);
  const safeDuration = Math.max(0, Math.min(7200, Math.round(durationSeconds)));
  const id = generateDocId('quiz');
  const path = `quizResults/${id}`;

  try {
    await setDoc(doc(db, 'quizResults', id), {
      userId: uid,
      score: safeScore,
      totalQuestions: safeTotal,
      percentage: safePct,
      durationSeconds: safeDuration,
      completedAt: serverTimestamp(),
    });
    return {
      id,
      userId: uid,
      score: safeScore,
      totalQuestions: safeTotal,
      percentage: safePct,
      durationSeconds: safeDuration,
      completedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserQuizResults(uid: string): Promise<QuizResult[]> {
  const path = 'quizResults';
  try {
    const q = query(collection(db, 'quizResults'), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items: QuizResult[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        score: data.score,
        totalQuestions: data.totalQuestions,
        percentage: data.percentage,
        durationSeconds: data.durationSeconds,
        completedAt: toDate(data.completedAt),
      };
    });
    return items.sort((a, b) => (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitSecurityReport(
  uid: string,
  category: ReportCategory,
  description: string,
  suspiciousIndicator?: string
): Promise<SecurityReport> {
  const cleanDesc = sanitizeText(description, BLUEPRINT_LIMITS.REPORT_DESC_MAX);
  if (cleanDesc.length < BLUEPRINT_LIMITS.REPORT_DESC_MIN) {
    throw new Error('Description must be at least 10 characters long.');
  }
  const cleanIndicator = suspiciousIndicator
    ? sanitizeText(suspiciousIndicator, BLUEPRINT_LIMITS.REPORT_INDICATOR_MAX)
    : '';

  const id = generateDocId('rep');
  const path = `reports/${id}`;
  const payload: Record<string, unknown> = {
    userId: uid,
    category,
    description: cleanDesc,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (cleanIndicator) {
    payload.suspiciousIndicator = cleanIndicator;
  }

  try {
    await setDoc(doc(db, 'reports', id), payload);
    return {
      id,
      userId: uid,
      category,
      description: cleanDesc,
      suspiciousIndicator: cleanIndicator || undefined,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserReports(uid: string): Promise<SecurityReport[]> {
  const path = 'reports';
  try {
    const q = query(collection(db, 'reports'), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items: SecurityReport[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        category: data.category,
        description: data.description,
        suspiciousIndicator: data.suspiciousIndicator,
        status: data.status,
        adminNotes: data.adminNotes,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    });
    return items.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPublishedLearningModules(): Promise<LearningModule[]> {
  const path = 'learningModules';
  try {
    const q = query(collection(db, 'learningModules'), where('published', '==', true), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        category: data.category,
        summary: data.summary,
        explanation: data.explanation,
        warningSigns: Array.isArray(data.warningSigns) ? data.warningSigns : [],
        exampleScenario: data.exampleScenario,
        preventionTips: Array.isArray(data.preventionTips) ? data.preventionTips : [],
        readMinutes: Number(data.readMinutes) || 5,
        published: Boolean(data.published),
        source: 'firestore',
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------- ADMIN SERVICES ----------------

export async function getAllUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(200)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: data.uid,
          displayName: data.displayName,
          email: data.email,
          role: data.role,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllQuizResultsAdmin(): Promise<QuizResult[]> {
  const path = 'quizResults';
  try {
    const snap = await getDocs(query(collection(db, 'quizResults'), limit(300)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId,
          score: data.score,
          totalQuestions: data.totalQuestions,
          percentage: data.percentage,
          durationSeconds: data.durationSeconds,
          completedAt: toDate(data.completedAt),
        };
      })
      .sort((a, b) => (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllLearningProgressAdmin(): Promise<LearningProgress[]> {
  const path = 'learningProgress';
  try {
    const snap = await getDocs(query(collection(db, 'learningProgress'), limit(200)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        userId: data.userId,
        completedModules: Array.isArray(data.completedModules) ? data.completedModules : [],
        checklistItems: Array.isArray(data.checklistItems) ? data.checklistItems : [],
        simulatorCompleted: Array.isArray(data.simulatorCompleted) ? data.simulatorCompleted : [],
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllReportsAdmin(): Promise<SecurityReport[]> {
  const path = 'reports';
  try {
    const snap = await getDocs(query(collection(db, 'reports'), limit(200)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId,
          category: data.category,
          description: data.description,
          suspiciousIndicator: data.suspiciousIndicator,
          status: data.status,
          adminNotes: data.adminNotes,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReportStatusAdmin(
  reportId: string,
  status: ReportStatus,
  adminNotes: string
): Promise<void> {
  if (!isValidBlueprintId(reportId)) {
    throw new Error('Invalid report ID.');
  }
  const path = `reports/${reportId}`;
  const cleanNotes = sanitizeText(adminNotes, BLUEPRINT_LIMITS.ADMIN_NOTES_MAX);
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      adminNotes: cleanNotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getAllLearningModulesAdmin(): Promise<LearningModule[]> {
  const path = 'learningModules';
  try {
    const snap = await getDocs(query(collection(db, 'learningModules'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        category: data.category,
        summary: data.summary,
        explanation: data.explanation,
        warningSigns: Array.isArray(data.warningSigns) ? data.warningSigns : [],
        exampleScenario: data.exampleScenario,
        preventionTips: Array.isArray(data.preventionTips) ? data.preventionTips : [],
        readMinutes: Number(data.readMinutes) || 5,
        published: Boolean(data.published),
        source: 'firestore',
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveLearningModuleAdmin(
  moduleData: Omit<LearningModule, 'source' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  if (!isValidBlueprintId(moduleData.id)) {
    throw new Error('Module ID must use only letters, numbers, hyphens, or underscores.');
  }
  const path = `learningModules/${moduleData.id}`;
  const ref = doc(db, 'learningModules', moduleData.id);

  const cleanWarningSigns = moduleData.warningSigns
    .map((item) => sanitizeText(item, 200))
    .filter(Boolean)
    .slice(0, 10);
  const cleanPreventionTips = moduleData.preventionTips
    .map((item) => sanitizeText(item, 200))
    .filter(Boolean)
    .slice(0, 10);

  if (cleanWarningSigns.length === 0 || cleanPreventionTips.length === 0) {
    throw new Error('At least one warning sign and one prevention tip are required.');
  }

  const sanitized = {
    title: sanitizeText(moduleData.title, BLUEPRINT_LIMITS.MODULE_TITLE_MAX),
    category: sanitizeText(moduleData.category, BLUEPRINT_LIMITS.MODULE_CATEGORY_MAX),
    summary: sanitizeText(moduleData.summary, BLUEPRINT_LIMITS.MODULE_SUMMARY_MAX),
    explanation: sanitizeText(moduleData.explanation, BLUEPRINT_LIMITS.MODULE_EXPLANATION_MAX),
    warningSigns: cleanWarningSigns,
    exampleScenario: sanitizeText(moduleData.exampleScenario, BLUEPRINT_LIMITS.MODULE_EXAMPLE_MAX),
    preventionTips: cleanPreventionTips,
    readMinutes: Math.max(1, Math.min(60, Math.round(moduleData.readMinutes))),
    published: Boolean(moduleData.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(ref, {
        id: moduleData.id,
        ...sanitized,
      });
    } else {
      await updateDoc(ref, sanitized);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteLearningModuleAdmin(moduleId: string): Promise<void> {
  if (!isValidBlueprintId(moduleId)) {
    throw new Error('Invalid module ID.');
  }
  const path = `learningModules/${moduleId}`;
  try {
    await deleteDoc(doc(db, 'learningModules', moduleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
