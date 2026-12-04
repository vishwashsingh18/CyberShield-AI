export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface QuizResult {
  id: string;
  userId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  durationSeconds: number;
  completedAt: Date | null;
}

export interface LearningProgress {
  userId: string;
  completedModules: string[];
  checklistItems: string[];
  simulatorCompleted: string[];
  updatedAt: Date | null;
}

export type ReportCategory =
  | 'phishing'
  | 'impersonation'
  | 'fake-offer'
  | 'unsafe-download'
  | 'other';

export type ReportStatus = 'pending' | 'reviewed' | 'resolved';

export interface SecurityReport {
  id: string;
  userId: string;
  category: ReportCategory;
  description: string;
  suspiciousIndicator?: string;
  status: ReportStatus;
  adminNotes?: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface LearningModule {
  id: string;
  title: string;
  category: string;
  summary: string;
  explanation: string;
  warningSigns: string[];
  exampleScenario: string;
  preventionTips: string[];
  readMinutes: number;
  published: boolean;
  source?: 'curriculum' | 'firestore';
  updatedAt?: Date | null;
}

export interface SimulationOption {
  id: string;
  label: string;
  isSafe: boolean;
  verdictTitle: string;
  explanation: string;
  recommendedAction: string;
}

export interface SimulationScenario {
  id: string;
  title: string;
  channel: string;
  senderLabel: string;
  previewMessage: string;
  contextHint: string;
  options: SimulationOption[];
}

export interface QuizQuestion {
  id: string;
  category: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SafetyChecklistItem {
  id: string;
  category: string;
  title: string;
  description: string;
  recommendation: string;
  weight: number;
}
