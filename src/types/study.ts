export type LearningStyle = 'Hands-On' | 'Visual' | 'Analogy' | 'Exam Drill';

export type PacingMode = 'sprint' | 'balanced' | 'deep';

export type SubjectCategory = 'IPA' | 'IPS' | 'Bahasa' | string;

export interface StepCheck {
  question: string;
  options: string[];
  correctIndex: number;
  trapExplanation: string;
}

export interface StepStyleVariant {
  headline: string;
  visualOverview: string;
  body: string;
  praktekAction: string;
}

export interface StudyStep {
  id: string;
  kisiKisiTarget: string;
  sourceNoteSnippet: string;
  isExternalKnowledge: boolean;
  style: LearningStyle;
  headline: string;
  visualOverview: string;
  body: string;
  praktekAction: string;
  check: StepCheck;
  generatedImageUrl?: string;
  // Optional offline pre-authored variations used only by built-in offline sample decks
  offlineVariants?: Partial<Record<LearningStyle, StepStyleVariant>>;
  offlineShorten?: { headline: string; body: string };
  offlineSplit?: StudyStep[];
  offlineTutorHints?: {
    simpler?: string;
    example?: string;
    whyMissed?: string;
    extraCheck?: string;
  };
}

export interface Round {
  roundNumber: number;
  roundTitle: string;
  steps: StudyStep[];
}

export interface Deck {
  id?: string;
  deckTitle: string;
  subjectCategory: string;
  detectedLanguage: string;
  isSampleDeck?: boolean;
  rounds: Round[];
}

export type StepOutcomeStatus = 'unattempted' | 'passed_first_try' | 'needed_retry';

export interface StepOutcome {
  status: StepOutcomeStatus;
  attempts: number;
  selectedOptionIndex: number | null;
  latestWrongAnswer: string | null;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  expanded?: boolean;
  timestamp: number;
}

export interface StudySession {
  id: string;
  deck: Deck;
  learningStyleInput: string;
  preferredStyle: LearningStyle;
  subjectCategory: SubjectCategory;
  subtopic: string;
  pacingMode: PacingMode;
  currentRoundIndex: number;
  currentStepIndex: number;
  outcomes: Record<string, StepOutcome>;
  completedStepIds: string[];
  scratchpad: string;
  tutorHistory: Record<string, TutorMessage[]>;
  startedAt: number;
  updatedAt: number;
  isFinished: boolean;
  isWeakDrill?: boolean;
}

export interface SessionHistorySummary {
  id: string;
  deckTitle: string;
  subjectCategory: string;
  roundIndex: number;
  stepIndex: number;
  totalStepsInRound: number;
  completedCount: number;
  totalSteps: number;
  updatedAt: number;
  isFinished: boolean;
}
