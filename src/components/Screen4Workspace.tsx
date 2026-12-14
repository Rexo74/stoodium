import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  History as HistoryIcon,
  ImagePlus,
  Layers,
  Loader2,
  MessageSquarePlus,
  Minimize2,
  PanelLeft,
  Plus,
  RefreshCw,
  Scissors,
  Send,
  Sparkles,
  Timer,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  AppLanguage,
  ChatThread,
  LearningStyle,
  QuizQuestionOutcome,
  SessionHistorySummary,
  StudySession,
  StudyStep,
  TutorMessage,
} from '../types/study';
import {
  getGlobalStepNumber,
  getNextStepTarget,
  getPrevStepTarget,
  getTotalStepsCount,
  isSprintRapidRecallStep,
} from '../utils/studyLogic';
import { getQuizQuestionsForStep } from '../data/sampleStepQuizzes';
import {
  askSideTutor,
  generateStepPhoto,
  StatusCallback,
  transformStudyStep,
} from '../utils/apiClient';
import { loadChatThreads, saveChatThreads } from '../utils/storage';
import { getTranslations } from '../i18n/translations';
import { getProximityColor } from './ProcessStepper';
import { RichText } from './RichText';

interface Screen4WorkspaceProps {
  language: AppLanguage;
  session: StudySession;
  workspaceMode: 'study' | 'quiz';
  onChangeWorkspaceMode: (mode: 'study' | 'quiz') => void;
  historySummaries: SessionHistorySummary[];
  onUpdateSession: (
    updated: StudySession | ((prev: StudySession) => StudySession)
  ) => void;
  onSelectHistorySession: (sessionId: string) => void;
  onFinishSession: () => void;
  onStatusNotice: StatusCallback;
}

const STYLE_CYCLE: LearningStyle[] = ['Hands-On', 'Visual', 'Analogy', 'Exam Drill'];

export const Screen4Workspace: React.FC<Screen4WorkspaceProps> = ({
  language,
  session,
  workspaceMode,
  onChangeWorkspaceMode,
  historySummaries,
  onUpdateSession,
  onSelectHistorySession,
  onFinishSession,
  onStatusNotice,
}) => {
  const t = getTranslations(language);
  const { deck, currentRoundIndex, currentStepIndex, outcomes, completedStepIds, pacingMode } =
    session;

  const currentRound = deck.rounds[currentRoundIndex];
  const currentStep = currentRound?.steps[currentStepIndex];

  const [showSource, setShowSource] = useState(false);
  const [isTransforming, setIsTransforming] = useState<string | null>(null);
  const [transformError, setTransformError] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  // Tutor & Persistent Chat Threads
  const [tutorInput, setTutorInput] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => loadChatThreads());
  const [activeThreadId, setActiveThreadId] = useState<string | null>(() => {
    const existing = loadChatThreads();
    return existing[0]?.id ?? null;
  });
  const [chatHistoryOpen, setChatHistoryOpen] = useState(true);
  const [renamingThreadId, setRenamingThreadId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [dismissedMotivationKey, setDismissedMotivationKey] = useState<string | null>(null);

  // Mobile drawers
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [mobileAiOpen, setMobileAiOpen] = useState(false);

  // Sprint 30s rapid recall timer
  const isRapidRecall = currentStep
    ? isSprintRapidRecallStep(pacingMode, deck, currentRoundIndex, currentStepIndex)
    : false;
  const [recallSeconds, setRecallSeconds] = useState(30);
  const [recallRunning, setRecallRunning] = useState(false);

  useEffect(() => {
    setShowSource(false);
    setTransformError(null);
    setImageError(null);
    setTutorError(null);
    if (isRapidRecall) {
      setRecallSeconds(30);
      setRecallRunning(true);
    } else {
      setRecallRunning(false);
    }
  }, [currentStep?.id, isRapidRecall]);

  // Auto-select existing thread for the current step if available
  useEffect(() => {
    if (!currentStep) return;
    const match = chatThreads.find((th) => th.stepId === currentStep.id);
    if (match) {
      setActiveThreadId(match.id);
    } else {
      setActiveThreadId((prev) => {
        // Keep a thread if it has messages or belongs to this step; otherwise detach cleanly
        const current = chatThreads.find((th) => th.id === prev);
        if (current && current.messages.length === 0 && !current.stepId) return prev;
        return null;
      });
    }
  }, [currentStep?.id]);

  useEffect(() => {
    if (!recallRunning || recallSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setRecallSeconds((prev) => {
        if (prev <= 1) {
          setRecallRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recallRunning, recallSeconds]);

  const quizQuestions = useMemo(() => {
    if (!currentStep) return [];
    return getQuizQuestionsForStep(currentStep);
  }, [currentStep]);

  if (!currentRound || !currentStep) {
    return null;
  }

  const outcome = outcomes[currentStep.id] ?? {
    status: 'unattempted',
    attempts: 0,
    selectedOptionIndex: null,
    latestWrongAnswer: null,
    quizQuestionIndex: 0,
    quizResults: {},
  };

  const totalQuestions = Math.max(1, quizQuestions.length);
  const currentQIndex = Math.min(
    totalQuestions - 1,
    Math.max(0, outcome.quizQuestionIndex ?? 0)
  );
  const activeQuestion = quizQuestions[currentQIndex] ?? quizQuestions[0];
  const quizResults = outcome.quizResults ?? {};
  const activeQResult: QuizQuestionOutcome = quizResults[currentQIndex] ?? {
    attempts: 0,
    selectedOptionIndex: null,
    isCorrect: false,
    hadWrongAttempt: false,
    latestWrongAnswer: null,
  };

  const answeredCorrectCount = quizQuestions.filter((_, idx) => quizResults[idx]?.isCorrect).length;
  const isStepPassed =
    outcome.status === 'passed_first_try' ||
    outcome.status === 'needed_retry' ||
    answeredCorrectCount >= totalQuestions;

  const quizProgressPercent = Math.round(((currentQIndex + 1) / totalQuestions) * 100);

  const nextTarget = getNextStepTarget(deck, currentRoundIndex, currentStepIndex);
  const prevTarget = getPrevStepTarget(deck, currentRoundIndex, currentStepIndex);

  const totalSteps = getTotalStepsCount(deck);
  const globalStepNum = getGlobalStepNumber(deck, currentRoundIndex, currentStepIndex);

  const activeThread = chatThreads.find((th) => th.id === activeThreadId) ?? null;
  const activeMessages: TutorMessage[] = activeThread
    ? activeThread.messages
    : session.tutorHistory[currentStep.id] ?? [];

  // Periodic motivational micro-message selection (for both Study Steps & 5-Question Quiz)
  const motivationState = (() => {
    if (workspaceMode === 'study') {
      const shouldShowOnStudy =
        globalStepNum === 1 || globalStepNum % 2 === 1 || completedStepIds.length > 0;
      if (!shouldShowOnStudy) return null;
      const pool = t.motivational.studyStep;
      const message = pool[(globalStepNum + completedStepIds.length - 1) % pool.length];
      return { key: `study-${currentStep.id}`, message };
    }
    if (isStepPassed && activeQResult.isCorrect) {
      const pool = t.motivational.stepCompleted;
      return {
        key: `quiz-done-${currentStep.id}-${currentQIndex}`,
        message: pool[(globalStepNum - 1) % pool.length],
      };
    }
    if (activeQResult.isCorrect && activeQResult.hadWrongAttempt) {
      const pool = t.motivational.recoveredFromWrong;
      return {
        key: `quiz-rec-${currentStep.id}-${currentQIndex}`,
        message: pool[currentQIndex % pool.length],
      };
    }
    if (currentQIndex === 2 && totalQuestions >= 5) {
      const pool = t.motivational.quizHalfway;
      return {
        key: `quiz-half-${currentStep.id}`,
        message: pool[(globalStepNum + currentQIndex) % pool.length],
      };
    }
    return null;
  })();

  const visibleMotivation =
    motivationState && motivationState.key !== dismissedMotivationKey
      ? motivationState
      : null;

  const persistThreads = (updater: (prev: ChatThread[]) => ChatThread[]) => {
    setChatThreads((prev) => {
      const next = updater(prev);
      saveChatThreads(next);
      return next;
    });
  };

  const handleCreateNewChat = () => {
    const newThread: ChatThread = {
      id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${currentStep.headline}`.slice(0, 48) || t.tutor.untitledChat,
      stepId: currentStep.id,
      topicContext: `${deck.deckTitle} · ${currentStep.headline}`,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    persistThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  };

  const handleDeleteThread = (threadId: string) => {
    persistThreads((prev) => {
      const filtered = prev.filter((th) => th.id !== threadId);
      if (activeThreadId === threadId) {
        setActiveThreadId(filtered[0]?.id ?? null);
      }
      return filtered;
    });
  };

  const handleCommitRename = (threadId: string) => {
    const trimmed = renameValue.trim();
    if (trimmed) {
      persistThreads((prev) =>
        prev.map((th) => (th.id === threadId ? { ...th, title: trimmed } : th))
      );
    }
    setRenamingThreadId(null);
    setRenameValue('');
  };

  const handleSelectQuizOption = (optionIdx: number) => {
    if (!activeQuestion || activeQResult.isCorrect) return;

    const isCorrect = optionIdx === activeQuestion.correctIndex;
    const chosenText = activeQuestion.options[optionIdx];
    const stepId = currentStep.id;

    onUpdateSession((prev) => {
      const prevStepOut = prev.outcomes[stepId] ?? {
        status: 'unattempted',
        attempts: 0,
        selectedOptionIndex: null,
        latestWrongAnswer: null,
        quizQuestionIndex: 0,
        quizResults: {},
      };
      const prevResults = prevStepOut.quizResults ?? {};
      const prevQ = prevResults[currentQIndex] ?? {
        attempts: 0,
        selectedOptionIndex: null,
        isCorrect: false,
        hadWrongAttempt: false,
        latestWrongAnswer: null,
      };

      const nextQ: QuizQuestionOutcome = {
        attempts: prevQ.attempts + 1,
        selectedOptionIndex: optionIdx,
        isCorrect,
        hadWrongAttempt: prevQ.hadWrongAttempt || !isCorrect,
        latestWrongAnswer: isCorrect ? prevQ.latestWrongAnswer : chosenText,
      };

      const updatedResults = {
        ...prevResults,
        [currentQIndex]: nextQ,
      };

      const allPassedNow = quizQuestions.every((_, idx) => updatedResults[idx]?.isCorrect);
      const anyWrongAcrossQuiz = quizQuestions.some(
        (_, idx) => updatedResults[idx]?.hadWrongAttempt
      );

      const nextStatus = allPassedNow
        ? anyWrongAcrossQuiz
          ? 'needed_retry'
          : 'passed_first_try'
        : prevStepOut.status;

      const updatedCompleted =
        allPassedNow && !prev.completedStepIds.includes(stepId)
          ? [...prev.completedStepIds, stepId]
          : prev.completedStepIds;

      const totalAttempts = Object.values(updatedResults).reduce((acc, r) => acc + r.attempts, 0);

      return {
        ...prev,
        outcomes: {
          ...prev.outcomes,
          [stepId]: {
            ...prevStepOut,
            status: nextStatus,
            attempts: Math.max(prevStepOut.attempts, totalAttempts),
            selectedOptionIndex: optionIdx,
            latestWrongAnswer: isCorrect ? prevStepOut.latestWrongAnswer : chosenText,
            quizQuestionIndex: currentQIndex,
            quizResults: updatedResults,
          },
        },
        completedStepIds: updatedCompleted,
        updatedAt: Date.now(),
      };
    });
  };

  const handleSetQuizQuestionIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(totalQuestions - 1, nextIdx));
    onUpdateSession((prev) => {
      const prevStepOut = prev.outcomes[currentStep.id] ?? {
        status: 'unattempted',
        attempts: 0,
        selectedOptionIndex: null,
        latestWrongAnswer: null,
        quizQuestionIndex: 0,
        quizResults: {},
      };
      return {
        ...prev,
        outcomes: {
          ...prev.outcomes,
          [currentStep.id]: {
            ...prevStepOut,
            quizQuestionIndex: clamped,
          },
        },
        updatedAt: Date.now(),
      };
    });
  };

  const handleNextStep = () => {
    if (!isStepPassed) return;
    if (nextTarget) {
      onUpdateSession((prev) => ({
        ...prev,
        currentRoundIndex: nextTarget.roundIndex,
        currentStepIndex: nextTarget.stepIndex,
        updatedAt: Date.now(),
      }));
      onChangeWorkspaceMode('study');
    } else {
      onFinishSession();
    }
  };

  const handlePrevStep = () => {
    if (!prevTarget) return;
    onUpdateSession((prev) => ({
      ...prev,
      currentRoundIndex: prevTarget.roundIndex,
      currentStepIndex: prevTarget.stepIndex,
      updatedAt: Date.now(),
    }));
    onChangeWorkspaceMode('study');
  };

  const handleJump = (rIdx: number, sIdx: number) => {
    onUpdateSession((prev) => ({
      ...prev,
      currentRoundIndex: rIdx,
      currentStepIndex: sIdx,
      updatedAt: Date.now(),
    }));
    onChangeWorkspaceMode('study');
    setMobileHistoryOpen(false);
  };

  const replaceCurrentStep = (newSteps: StudyStep[]) => {
    const targetRoundIdx = currentRoundIndex;
    const targetStepIdx = currentStepIndex;
    const replacedId = currentStep.id;
    const keptIds = new Set(newSteps.map((s) => s.id));

    onUpdateSession((prev) => {
      const newRounds = prev.deck.rounds.map((r, rIdx) => {
        if (rIdx !== targetRoundIdx) return r;
        const before = r.steps.slice(0, targetStepIdx);
        const after = r.steps.slice(targetStepIdx + 1);
        return {
          ...r,
          steps: [...before, ...newSteps, ...after],
        };
      });

      const completedStepIds = keptIds.has(replacedId)
        ? prev.completedStepIds
        : prev.completedStepIds.filter((id) => id !== replacedId);

      const nextOutcomes = { ...prev.outcomes };
      if (!keptIds.has(replacedId)) {
        delete nextOutcomes[replacedId];
      }

      return {
        ...prev,
        deck: { ...prev.deck, rounds: newRounds },
        completedStepIds,
        outcomes: nextOutcomes,
        updatedAt: Date.now(),
      };
    });
  };

  const handleSwitchStyle = async () => {
    setTransformError(null);
    const currentIndex = STYLE_CYCLE.indexOf(currentStep.style);
    const targetStyle = STYLE_CYCLE[(currentIndex + 1) % STYLE_CYCLE.length];

    if (deck.isSampleDeck && currentStep.offlineVariants?.[targetStyle]) {
      const variant = currentStep.offlineVariants[targetStyle]!;
      replaceCurrentStep([
        {
          ...currentStep,
          style: targetStyle,
          headline: variant.headline,
          visualOverview: variant.visualOverview,
          body: variant.body,
          praktekAction: variant.praktekAction,
        },
      ]);
      return;
    }

    setIsTransforming('switch');
    try {
      const result = await transformStudyStep(
        {
          step: currentStep,
          action: 'switch_style',
          targetStyle,
          detectedLanguage: deck.detectedLanguage,
          language,
        },
        onStatusNotice
      );
      if (result.step) {
        replaceCurrentStep([{ ...currentStep, ...result.step, id: currentStep.id }]);
      }
    } catch (err) {
      if (deck.isSampleDeck) {
        replaceCurrentStep([
          {
            ...currentStep,
            style: targetStyle,
            headline: `[${targetStyle}] ${currentStep.headline}`,
          },
        ]);
      } else {
        setTransformError(err instanceof Error ? err.message : 'Failed to switch style.');
      }
    } finally {
      setIsTransforming(null);
    }
  };

  const handleShorten = async () => {
    setTransformError(null);
    if (deck.isSampleDeck) {
      if (currentStep.offlineShorten) {
        replaceCurrentStep([
          {
            ...currentStep,
            headline: currentStep.offlineShorten.headline,
            body: currentStep.offlineShorten.body,
          },
        ]);
      } else {
        const sentences = currentStep.body
          .split(/(?<=[.!?])\s+/)
          .filter(Boolean)
          .slice(0, 2);
        replaceCurrentStep([
          {
            ...currentStep,
            body: sentences.map((s) => `• ${s}`).join('\n'),
          },
        ]);
      }
      return;
    }

    setIsTransforming('shorten');
    try {
      const result = await transformStudyStep(
        {
          step: currentStep,
          action: 'shorten',
          detectedLanguage: deck.detectedLanguage,
          language,
        },
        onStatusNotice
      );
      if (result.step) {
        replaceCurrentStep([{ ...currentStep, ...result.step, id: currentStep.id }]);
      }
    } catch (err) {
      setTransformError(err instanceof Error ? err.message : 'Failed to shorten step.');
    } finally {
      setIsTransforming(null);
    }
  };

  const handleSplitStep = async () => {
    setTransformError(null);
    if (deck.isSampleDeck) {
      if (currentStep.offlineSplit && currentStep.offlineSplit.length > 0) {
        replaceCurrentStep(currentStep.offlineSplit);
        return;
      }
      const sentences = currentStep.body.split(/(?<=[.!?])\s+/).filter(Boolean);
      const mid = Math.max(1, Math.ceil(sentences.length / 2));
      const part1Body = sentences.slice(0, mid).join(' ') || currentStep.body;
      const part2Body = sentences.slice(mid).join(' ') || currentStep.praktekAction;

      const micro1: StudyStep = {
        ...currentStep,
        id: `${currentStep.id}-a`,
        headline: `${currentStep.headline} (1/2)`,
        body: part1Body,
      };
      const micro2: StudyStep = {
        ...currentStep,
        id: `${currentStep.id}-b`,
        headline: `${currentStep.headline} (2/2)`,
        body: part2Body,
      };
      replaceCurrentStep([micro1, micro2]);
      return;
    }

    setIsTransforming('split');
    try {
      const result = await transformStudyStep(
        {
          step: currentStep,
          action: 'split',
          detectedLanguage: deck.detectedLanguage,
          language,
        },
        onStatusNotice
      );
      if (result.steps && result.steps.length > 0) {
        const stamped = result.steps.map((s, idx) => ({
          ...s,
          id: s.id || `${currentStep.id}-split-${idx + 1}`,
        }));
        replaceCurrentStep(stamped);
      }
    } catch (err) {
      setTransformError(err instanceof Error ? err.message : 'Failed to split step.');
    } finally {
      setIsTransforming(null);
    }
  };

  const sendTutorQuery = async (
    userMessage: string,
    trigger?: string,
    expand = false
  ) => {
    if (!userMessage.trim()) return;
    setTutorError(null);

    const stepId = currentStep.id;
    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: userMessage,
      timestamp: Date.now(),
    };

    // Ensure an active persistent thread exists and capture accurate base messages
    let targetThreadId = activeThreadId;
    let baseMessages: TutorMessage[] = [];
    const existingActive = targetThreadId
      ? chatThreads.find((th) => th.id === targetThreadId)
      : undefined;

    if (existingActive) {
      baseMessages = existingActive.messages;
    } else {
      const existingForStep = chatThreads.find((th) => th.stepId === stepId);
      if (existingForStep) {
        targetThreadId = existingForStep.id;
        baseMessages = existingForStep.messages;
        setActiveThreadId(targetThreadId);
      } else {
        targetThreadId = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        baseMessages = [];
        const created: ChatThread = {
          id: targetThreadId,
          title: `${currentStep.headline}`.slice(0, 48) || userMessage.slice(0, 36),
          stepId,
          topicContext: `${deck.deckTitle} · ${currentStep.headline}`,
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        persistThreads((prev) => [created, ...prev]);
        setActiveThreadId(targetThreadId);
      }
    }

    const nextHistory = [...baseMessages, userMsg];

    persistThreads((prev) =>
      prev.map((th) =>
        th.id === targetThreadId
          ? {
              ...th,
              messages: [...th.messages, userMsg],
              updatedAt: Date.now(),
            }
          : th
      )
    );

    onUpdateSession((prev) => ({
      ...prev,
      tutorHistory: {
        ...prev.tutorHistory,
        [stepId]: [...(prev.tutorHistory[stepId] ?? []), userMsg],
      },
      updatedAt: Date.now(),
    }));

    // Offline instant hints for Sample Decks ONLY when UI language matches the sample deck language
    if (
      deck.isSampleDeck &&
      trigger &&
      currentStep.offlineTutorHints &&
      !expand &&
      language === (deck.detectedLanguage || 'id')
    ) {
      const hints = currentStep.offlineTutorHints;
      const latestWrong = activeQResult.latestWrongAnswer ?? outcome.latestWrongAnswer;
      let offlineReply: string | undefined;
      if (trigger === 'Explain Simpler') offlineReply = hints.simpler;
      else if (trigger === 'Real-World Example') offlineReply = hints.example;
      else if (trigger === 'Why Did I Miss That?') {
        offlineReply = latestWrong
          ? `${latestWrong}: ${hints.whyMissed || currentStep.check.trapExplanation}`
          : hints.whyMissed || currentStep.check.trapExplanation;
      } else if (trigger === '1-Question Check') offlineReply = hints.extraCheck;

      if (offlineReply) {
        const aiMsg: TutorMessage = {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: offlineReply,
          timestamp: Date.now(),
        };
        persistThreads((prev) =>
          prev.map((th) =>
            th.id === targetThreadId
              ? { ...th, messages: [...th.messages, aiMsg], updatedAt: Date.now() }
              : th
          )
        );
        onUpdateSession((prev) => ({
          ...prev,
          tutorHistory: {
            ...prev.tutorHistory,
            [stepId]: [...(prev.tutorHistory[stepId] ?? []), aiMsg],
          },
          updatedAt: Date.now(),
        }));
        return;
      }
    }

    setIsTutorLoading(true);
    try {
      const reply = await askSideTutor(
        {
          step: currentStep,
          kisiKisiTarget: currentStep.kisiKisiTarget,
          pacingMode,
          learningStyle: session.learningStyleInput || session.preferredStyle,
          latestWrongAnswer: activeQResult.latestWrongAnswer ?? outcome.latestWrongAnswer,
          trigger,
          userMessage,
          expand,
          history: nextHistory,
          language,
        },
        onStatusNotice
      );

      const aiMsg: TutorMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: reply,
        expanded: expand,
        timestamp: Date.now(),
      };

      persistThreads((prev) =>
        prev.map((th) =>
          th.id === targetThreadId
            ? { ...th, messages: [...th.messages, aiMsg], updatedAt: Date.now() }
            : th
        )
      );

      onUpdateSession((prev) => ({
        ...prev,
        tutorHistory: {
          ...prev.tutorHistory,
          [stepId]: [...(prev.tutorHistory[stepId] ?? []), aiMsg],
        },
        updatedAt: Date.now(),
      }));
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Tutor request failed.');
    } finally {
      setIsTutorLoading(false);
    }
  };

  const handleTutorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = tutorInput.trim();
    if (!msg || isTutorLoading) return;
    setTutorInput('');
    sendTutorQuery(msg);
  };

  const renderHistoryRailContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between">
        <span className="font-display text-xs font-bold text-[var(--text-primary)]">
          {t.workspace.historyTitle}
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
          {completedStepIds.length}/{totalSteps}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
        <div className="p-2 space-y-1">
          <div className="px-1 py-1 font-mono text-[11px] text-[var(--text-muted)]">
            {t.workspace.currentSteps}
          </div>
          {deck.rounds.map((round, rIdx) => (
            <div key={round.roundNumber} className="space-y-1">
              {round.steps.map((step, sIdx) => {
                const isCurrent = rIdx === currentRoundIndex && sIdx === currentStepIndex;
                const isCompleted = completedStepIds.includes(step.id);
                const visibleInSprint =
                  pacingMode !== 'sprint' ||
                  isCurrent ||
                  isCompleted ||
                  rIdx < currentRoundIndex ||
                  (rIdx === currentRoundIndex && sIdx <= currentStepIndex);

                if (!visibleInSprint) return null;

                const stepOut = outcomes[step.id];
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleJump(rIdx, sIdx)}
                    className={`w-full text-left px-2 py-1.5 text-xs rounded-[2px] border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)] text-[var(--text-primary)] font-medium'
                        : 'bg-transparent border-transparent hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] tabular-nums">
                      <span>
                        R{round.roundNumber}·S{sIdx + 1}
                      </span>
                      {stepOut?.status === 'passed_first_try' && (
                        <span className="text-[var(--accent-pass)]">{t.workspace.pass}</span>
                      )}
                      {stepOut?.status === 'needed_retry' && (
                        <span className="text-[var(--accent-warn)]">{t.workspace.retry}</span>
                      )}
                    </div>
                    <div className="truncate mt-0.5">{step.headline}</div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Persistent ChatGPT-Style AI Chat History in Left Rail */}
        <div className="p-2 space-y-1.5">
          <div className="px-1 py-1 flex items-center justify-between gap-1">
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {t.tutor.chatHistoryTitle} ({chatThreads.length})
            </span>
            <button
              type="button"
              onClick={() => {
                handleCreateNewChat();
                setChatHistoryOpen(true);
                setMobileHistoryOpen(false);
                setMobileAiOpen(true);
              }}
              className="font-mono text-[10px] font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              + {t.tutor.newChatBtn}
            </button>
          </div>
          {chatThreads.length === 0 ? (
            <p className="px-1 py-1 text-[11px] text-[var(--text-muted)] leading-snug">
              {t.tutor.noThreads}
            </p>
          ) : (
            <div className="space-y-1 max-h-44 overflow-y-auto">
              {chatThreads.slice(0, 8).map((th) => {
                const isSelected = th.id === activeThreadId;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setActiveThreadId(th.id);
                      setMobileHistoryOpen(false);
                      setMobileAiOpen(true);
                    }}
                    className={`w-full text-left px-2 py-1.5 text-xs rounded-[2px] border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)] text-[var(--text-primary)] font-medium'
                        : 'bg-transparent border-transparent hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="truncate">{th.title}</div>
                    <div className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                      {th.messages.length} msgs
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {historySummaries.length > 1 && (
          <div className="p-2 space-y-1">
            <div className="px-1 py-1 font-mono text-[11px] text-[var(--text-muted)]">
              {t.workspace.pastSessions}
            </div>
            {historySummaries
              .filter((h) => h.id !== session.id)
              .slice(0, 5)
              .map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    onSelectHistorySession(h.id);
                    setMobileHistoryOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs rounded-[2px] hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <div className="truncate font-medium text-[var(--text-primary)]">
                    {h.deckTitle}
                  </div>
                  <div className="font-mono text-[10px] tabular-nums">
                    {h.completedCount}/{h.totalSteps}
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderTutorContent = () => (
    <div className="flex flex-col h-full relative overflow-hidden">
      {/* Header with Chat History Toggle + New Chat */}
      <div className="px-3 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between gap-1.5 bg-[var(--bg-surface)]">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setChatHistoryOpen((v) => !v)}
            aria-expanded={chatHistoryOpen}
            aria-label={t.tutor.chatHistoryTitle}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono border rounded-[2px] transition-colors cursor-pointer shrink-0 ${
              chatHistoryOpen
                ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            <PanelLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {t.tutor.historyBtn} ({chatThreads.length})
            </span>
          </button>
          <span className="font-display text-xs font-bold text-[var(--text-primary)] truncate">
            {activeThread?.title || t.tutor.title}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCreateNewChat}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono font-semibold border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--accent-primary)] rounded-[2px] shrink-0 cursor-pointer"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.tutor.newChatBtn}</span>
        </button>
      </div>

      {/* Collapsible Study Chat History Sidebar (ChatGPT-Style) */}
      {chatHistoryOpen && (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] max-h-44 overflow-y-auto p-2.5 space-y-2 shrink-0">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
              {t.tutor.chatHistoryTitle} ({chatThreads.length})
            </span>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">
              {t.tutor.chatHistorySubtitle}
            </span>
          </div>

          {chatThreads.length === 0 ? (
            <div className="p-2 border border-dashed border-[var(--border-hairline)] rounded-[2px] text-xs text-[var(--text-muted)] space-y-1">
              <div className="font-medium text-[var(--text-primary)]">{t.tutor.noThreads}</div>
              <p className="text-[11px] leading-snug">{t.tutor.chatsEmptyAction}</p>
            </div>
          ) : (
            <div className="space-y-1">
              {chatThreads.map((th) => {
                const isSelected = th.id === activeThreadId;
                const isRenaming = renamingThreadId === th.id;

                return (
                  <div
                    key={th.id}
                    className={`p-2 border rounded-[2px] flex items-center justify-between gap-2 text-xs ${
                      isSelected
                        ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)]'
                    }`}
                  >
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleCommitRename(th.id);
                        }}
                        className="flex-1 flex items-center gap-1"
                      >
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          autoFocus
                          className="flex-1 px-1.5 py-0.5 text-xs bg-[var(--bg-canvas)] border border-[var(--accent-primary)] rounded-[2px] text-[var(--text-primary)] focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label={t.common.save}
                          className="p-1 text-[var(--accent-pass)] cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveThreadId(th.id);
                            setChatHistoryOpen(false);
                          }}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="font-medium text-[var(--text-primary)] truncate">
                            {th.title}
                          </div>
                          <div className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                            {th.messages.length} msgs
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingThreadId(th.id);
                              setRenameValue(th.title);
                            }}
                            aria-label={t.common.rename}
                            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteThread(th.id)}
                            aria-label={t.common.delete}
                            className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-fail)] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Quick Triggers */}
      <div className="p-2.5 border-b border-[var(--border-hairline)] grid grid-cols-2 gap-1.5 shrink-0">
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() =>
            sendTutorQuery(t.tutor.quickTriggers.simpler, 'Explain Simpler')
          }
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          {t.tutor.quickTriggers.simpler}
        </button>
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() =>
            sendTutorQuery(t.tutor.quickTriggers.example, 'Real-World Example')
          }
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          {t.tutor.quickTriggers.example}
        </button>
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() =>
            sendTutorQuery(
              activeQResult.latestWrongAnswer
                ? `${t.tutor.quickTriggers.whyMissed} ("${activeQResult.latestWrongAnswer}")`
                : t.tutor.quickTriggers.whyMissed,
              'Why Did I Miss That?'
            )
          }
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          {t.tutor.quickTriggers.whyMissed}
        </button>
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() =>
            sendTutorQuery(t.tutor.quickTriggers.extraCheck, '1-Question Check')
          }
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          {t.tutor.quickTriggers.extraCheck}
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {activeMessages.length === 0 ? (
          <div className="p-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] text-xs text-[var(--text-muted)] space-y-1.5">
            <div className="font-medium text-[var(--text-primary)]">
              {t.tutor.readyTitle} · {t.tutor.stepContext(globalStepNum)}
            </div>
            <p className="leading-relaxed">{t.tutor.readyDesc(pacingMode)}</p>
          </div>
        ) : (
          activeMessages.map((msg) => (
            <div
              key={msg.id}
              className={`p-2.5 border rounded-[2px] text-xs space-y-1.5 ${
                msg.role === 'user'
                  ? 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] ml-4'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] mr-2'
              }`}
            >
              <div className="font-mono text-[10px] text-[var(--text-muted)]">
                {msg.role === 'user' ? t.tutor.you : t.tutor.aiTutor}
              </div>
              <RichText text={msg.text} className="text-xs" />
              {msg.role === 'assistant' && !msg.expanded && (
                <button
                  type="button"
                  disabled={isTutorLoading}
                  onClick={() =>
                    sendTutorQuery(t.tutor.expandBtn, undefined, true)
                  }
                  className="font-mono text-[11px] text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  {t.tutor.expandBtn}
                </button>
              )}
            </div>
          ))
        )}

        {isTutorLoading && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>{t.tutor.thinking}</span>
          </div>
        )}

        {tutorError && (
          <div className="p-2 border border-[var(--accent-fail)] text-xs text-[var(--accent-fail)] rounded-[2px]">
            {tutorError}
          </div>
        )}
      </div>

      {/* Chat Input */}
      <form
        onSubmit={handleTutorSubmit}
        className="p-2.5 border-t border-[var(--border-hairline)] flex items-center gap-2 bg-[var(--bg-surface)] shrink-0"
      >
        <label htmlFor="side-ai-input" className="sr-only">
          {t.tutor.inputPlaceholder}
        </label>
        <input
          id="side-ai-input"
          type="text"
          value={tutorInput}
          onChange={(e) => setTutorInput(e.target.value)}
          placeholder={t.tutor.inputPlaceholder}
          className="flex-1 px-2.5 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
        <button
          type="submit"
          disabled={isTutorLoading || !tutorInput.trim()}
          aria-label={t.tutor.inputPlaceholder}
          className="p-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] disabled:opacity-40 cursor-pointer"
        >
          {tutorInput.trim() ? <Send className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </button>
      </form>
    </div>
  );

  // Wrong-answer misconception detail for selected wrong option
  const chosenOptionExplanation =
    activeQResult.selectedOptionIndex !== null &&
    activeQResult.selectedOptionIndex !== activeQuestion?.correctIndex
      ? activeQuestion?.optionExplanations?.[activeQResult.selectedOptionIndex] || ''
      : '';
  const correctOptionExplanation =
    activeQuestion?.optionExplanations?.[activeQuestion.correctIndex] ||
    activeQuestion?.trapExplanation ||
    '';

  return (
    <div className="min-h-[calc(100vh-5.5rem)] flex flex-col lg:grid lg:grid-cols-[224px_minmax(0,1fr)_340px] xl:grid-cols-[240px_minmax(0,1fr)_380px]">
      {/* Desktop & Landscape Tablet Left History Strip */}
      <aside
        aria-label={t.workspace.historyTitle}
        className="hidden lg:block border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] h-[calc(100vh-5.5rem)] sticky top-[5.5rem]"
      >
        {renderHistoryRailContent()}
      </aside>

      {/* Mobile & Portrait Tablet Drawer Bar */}
      <div className="lg:hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileHistoryOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] cursor-pointer"
        >
          <HistoryIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          <span>{t.workspace.historyTitle}</span>
        </button>
        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
          R{currentRoundIndex + 1}/{deck.rounds.length} · S{currentStepIndex + 1}/
          {currentRound.steps.length}
        </span>
        <button
          type="button"
          onClick={() => setMobileAiOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-white rounded-[2px] cursor-pointer"
        >
          <span>{t.tutor.title}</span>
        </button>
      </div>

      {/* Center Main Stage */}
      <main className="flex-1 px-4 sm:px-8 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Round & Step Counter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
          <div className="space-y-0.5">
            <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {t.workspace.roundStepCounter(
                currentRoundIndex + 1,
                deck.rounds.length,
                currentStepIndex + 1,
                currentRound.steps.length,
                currentRound.roundTitle
              )}
            </div>
            <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {deck.deckTitle}
            </div>
          </div>

          {isRapidRecall && (
            <div className="flex items-center gap-2 px-2.5 py-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] font-mono text-xs tabular-nums">
              <Timer className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{t.workspace.rapidRecall(recallSeconds)}</span>
            </div>
          )}
        </div>

        {workspaceMode === 'study' ? (
          /* ===================== 4. STUDY STEPS VIEW ===================== */
          <article className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
            {/* Target Tag + View Source Toggle */}
            <div className="px-5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="font-mono text-xs text-[var(--text-muted)] leading-snug">
                <span className="text-[var(--text-primary)] font-medium">
                  {t.workspace.kisiPrefix}
                </span>
                {currentStep.kisiKisiTarget}
              </div>
              <button
                type="button"
                onClick={() => setShowSource((v) => !v)}
                aria-expanded={showSource}
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.workspace.viewSource}</span>
                {showSource ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>

            {showSource && (
              <div className="px-5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs space-y-1">
                <div className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                  {currentStep.isExternalKnowledge
                    ? t.workspace.sourceExternal
                    : t.workspace.sourceNotes}
                </div>
                <p className="text-[var(--text-muted)] leading-relaxed">
                  {currentStep.sourceNoteSnippet || t.workspace.sourceFallback}
                </p>
              </div>
            )}

            {/* Periodic Motivational Micro-Message Banner on Study Step */}
            {visibleMotivation && (
              <div className="px-5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2 text-xs text-[var(--text-primary)]">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles
                    className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{visibleMotivation.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDismissedMotivationKey(visibleMotivation.key)}
                  aria-label={t.common.close}
                  className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Step Content Body */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-mono text-xs text-[var(--text-muted)]">
                    {t.workspace.stepStyleLabel(globalStepNum, currentStep.style)}
                  </div>
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
                    {currentStep.headline}
                  </h1>
                </div>

                {/* On-Card Controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isTransforming !== null}
                    onClick={handleSwitchStyle}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {isTransforming === 'switch' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{t.workspace.switchStyle}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isTransforming !== null}
                    onClick={handleSplitStep}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {isTransforming === 'split' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Scissors className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{t.workspace.splitStep}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isTransforming !== null}
                    onClick={handleShorten}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {isTransforming === 'shorten' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Minimize2 className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{t.workspace.shorten}</span>
                  </button>
                </div>
              </div>

              {transformError && (
                <div className="p-2.5 border border-[var(--accent-fail)] text-xs text-[var(--accent-fail)] rounded-[2px]">
                  {transformError}
                </div>
              )}

              {/* Visual Overview */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] overflow-hidden">
                <div className="px-3 py-1.5 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    {t.workspace.visualOverviewTitle}
                  </span>
                  <button
                    type="button"
                    disabled={isGeneratingImage}
                    onClick={async () => {
                      setImageError(null);
                      setIsGeneratingImage(true);
                      try {
                        const imageUrl = await generateStepPhoto(
                          {
                            headline: currentStep.headline,
                            kisiKisiTarget: currentStep.kisiKisiTarget,
                            visualOverview: currentStep.visualOverview,
                            subjectCategory: deck.subjectCategory,
                            language,
                          },
                          onStatusNotice
                        );
                        replaceCurrentStep([{ ...currentStep, generatedImageUrl: imageUrl }]);
                      } catch (err) {
                        setImageError(
                          err instanceof Error ? err.message : 'Could not create visual diagram.'
                        );
                      } finally {
                        setIsGeneratingImage(false);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 font-mono text-[11px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {isGeneratingImage ? (
                      <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>
                      {currentStep.generatedImageUrl
                        ? t.workspace.regenerateVisual
                        : t.workspace.createVisual}
                    </span>
                  </button>
                </div>

                {imageError && (
                  <div className="px-3 py-2 border-b border-[var(--border-hairline)] text-xs text-[var(--accent-fail)]">
                    {imageError}
                  </div>
                )}

                {currentStep.generatedImageUrl && (
                  <div className="p-3 border-b border-[var(--border-hairline)] bg-[#0C0D10]">
                    <img
                      src={currentStep.generatedImageUrl}
                      alt={currentStep.headline}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto max-h-72 object-contain mx-auto"
                    />
                  </div>
                )}

                <pre className="p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] overflow-x-auto whitespace-pre-wrap">
                  {currentStep.visualOverview}
                </pre>
              </div>

              {/* Step Body */}
              <div className="text-[15px]">
                <RichText text={currentStep.body} />
              </div>

              {/* Practice Action Block */}
              <div className="p-3.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] rounded-[2px] space-y-1">
                <div className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                  {t.workspace.praktekTitle}
                </div>
                <div className="text-xs leading-relaxed text-[var(--text-primary)]">
                  <RichText text={currentStep.praktekAction} />
                </div>
              </div>
            </div>

            {/* Transition CTA to 5-Question Quiz */}
            <div className="p-5 sm:p-6 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {t.quiz.title}
                </div>
                <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  {isStepPassed ? (
                    <span className="text-[var(--accent-pass)] font-semibold">
                      {outcome.status === 'passed_first_try'
                        ? t.quiz.passedFirstTry
                        : t.quiz.passedAfterRetry}{' '}
                      ({answeredCorrectCount}/{totalQuestions})
                    </span>
                  ) : (
                    <span>
                      {answeredCorrectCount}/{totalQuestions} · {t.quiz.answerToContinue}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onChangeWorkspaceMode('quiz')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {isStepPassed
                    ? t.workspace.reviewStepPassedBtn
                    : answeredCorrectCount > 0
                      ? t.workspace.resumeQuizBtn(currentQIndex + 1, totalQuestions)
                      : t.workspace.startQuizBtn}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ) : (
          /* ===================== 5. 5-QUESTION QUIZ VIEW ===================== */
          <article className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
            {/* Prominent Quiz Progress Bar Header */}
            <div className="p-5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onChangeWorkspaceMode('study')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.workspace.reviewNotesBtn}</span>
                </button>

                <span
                  className="font-mono text-xs font-semibold tabular-nums"
                  style={{ color: getProximityColor(quizProgressPercent) }}
                >
                  {t.quiz.progressLabel(currentQIndex + 1, totalQuestions, quizProgressPercent)}
                </span>
              </div>

              {/* Progress Bar */}
              <div
                className="h-2.5 w-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden"
                role="progressbar"
                aria-valuenow={quizProgressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.quiz.progressLabel(currentQIndex + 1, totalQuestions, quizProgressPercent)}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${quizProgressPercent}%`,
                    backgroundColor: getProximityColor(quizProgressPercent),
                  }}
                />
              </div>

              {/* Question Stepper Pills (1..5) */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {quizQuestions.map((_, qIdx) => {
                  const res = quizResults[qIdx];
                  const isCurrentQ = qIdx === currentQIndex;
                  const canJumpQ =
                    qIdx <= currentQIndex ||
                    Boolean(res?.isCorrect) ||
                    Boolean(quizResults[qIdx - 1]?.isCorrect);

                  return (
                    <button
                      key={qIdx}
                      type="button"
                      disabled={!canJumpQ}
                      onClick={() => handleSetQuizQuestionIndex(qIdx)}
                      style={
                        isCurrentQ
                          ? {
                              backgroundColor: getProximityColor(quizProgressPercent),
                              borderColor: getProximityColor(quizProgressPercent),
                              color: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`px-2.5 py-1 font-mono text-xs border rounded-[2px] tabular-nums transition-colors ${
                        isCurrentQ
                          ? 'font-semibold cursor-pointer'
                          : res?.isCorrect
                            ? 'bg-[var(--bg-surface)] border-[var(--accent-pass)] text-[var(--accent-pass)] cursor-pointer'
                            : canJumpQ
                              ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer'
                              : 'bg-transparent border-[var(--border-hairline)] text-[var(--text-muted)] opacity-45 cursor-not-allowed'
                      }`}
                    >
                      Q{qIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Motivational Micro-Message Banner (periodic encouragement) */}
            {visibleMotivation && (
              <div className="px-5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2 text-xs text-[var(--text-primary)]">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles
                    className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{visibleMotivation.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDismissedMotivationKey(visibleMotivation.key)}
                  aria-label={t.common.close}
                  className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Question Card */}
            {activeQuestion && (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {t.quiz.questionHeading(currentQIndex + 1, totalQuestions)} · {currentStep.headline}
                  </div>
                  {activeQResult.isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-pass)]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {activeQResult.hadWrongAttempt
                          ? t.quiz.passedAfterRetry
                          : t.quiz.passedFirstTry}
                      </span>
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {t.quiz.answerToContinue}
                    </span>
                  )}
                </div>

                <div className="text-base font-medium text-[var(--text-primary)] leading-snug">
                  <RichText text={activeQuestion.question} />
                </div>

                <div className="space-y-2.5" role="radiogroup" aria-label={t.quiz.title}>
                  {activeQuestion.options.map((opt, idx) => {
                    const isSelected = activeQResult.selectedOptionIndex === idx;
                    const isCorrectOption = idx === activeQuestion.correctIndex;
                    const showPass = isSelected && isCorrectOption;
                    const showFail = isSelected && !isCorrectOption;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectQuizOption(idx)}
                        className={`w-full text-left p-3.5 border rounded-[2px] text-sm transition-colors flex items-start gap-3 cursor-pointer ${
                          showPass
                            ? 'bg-[var(--bg-canvas)] border-[var(--accent-pass)] text-[var(--text-primary)]'
                            : showFail
                              ? 'bg-[var(--bg-canvas)] border-[var(--accent-fail)] text-[var(--text-primary)]'
                              : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)] text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="font-mono text-xs font-semibold text-[var(--text-muted)] pt-0.5 shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="flex-1 leading-snug">
                          <RichText text={opt} />
                        </span>
                        {showPass && (
                          <CheckCircle2
                            className="w-4 h-4 text-[var(--accent-pass)] shrink-0 mt-0.5"
                            aria-label="Correct"
                          />
                        )}
                        {showFail && (
                          <XCircle
                            className="w-4 h-4 text-[var(--accent-fail)] shrink-0 mt-0.5"
                            aria-label="Incorrect"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Wrong-Answer Explanation Card */}
                {activeQResult.selectedOptionIndex !== null &&
                  activeQResult.selectedOptionIndex !== activeQuestion.correctIndex && (
                    <div
                      role="alert"
                      className="p-4 border border-[var(--accent-fail)] bg-[var(--bg-canvas)] rounded-[2px] text-xs space-y-2"
                    >
                      <div className="font-mono font-semibold text-[var(--accent-fail)]">
                        {t.quiz.wrongCardTitle}
                      </div>

                      {chosenOptionExplanation && (
                        <div className="space-y-0.5">
                          <div className="font-semibold text-[var(--text-primary)]">
                            {t.quiz.whyChosenWrong}
                          </div>
                          <div className="text-[var(--text-primary)] leading-relaxed">
                            <RichText text={chosenOptionExplanation} />
                          </div>
                        </div>
                      )}

                      <div className="space-y-0.5 pt-1 border-t border-[var(--border-hairline)]">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {t.quiz.whyCorrectRight}
                        </div>
                        <div className="text-[var(--text-muted)] leading-relaxed">
                          <RichText text={activeQuestion.trapExplanation} />
                        </div>
                      </div>
                    </div>
                  )}

                {/* Correct Answer Explanation Card */}
                {activeQResult.isCorrect && (
                  <div className="p-4 border border-[var(--accent-pass)] bg-[var(--bg-canvas)] rounded-[2px] text-xs space-y-1.5">
                    <div className="font-mono font-semibold text-[var(--accent-pass)]">
                      {t.quiz.correctCardTitle}
                    </div>
                    <div className="text-[var(--text-primary)] leading-relaxed">
                      <RichText text={correctOptionExplanation} />
                    </div>
                  </div>
                )}

                {/* Quiz Question Footer */}
                <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={currentQIndex === 0}
                    onClick={() => handleSetQuizQuestionIndex(currentQIndex - 1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.quiz.prevQuestion}</span>
                  </button>

                  {currentQIndex < totalQuestions - 1 ? (
                    <button
                      type="button"
                      disabled={!activeQResult.isCorrect}
                      onClick={() => handleSetQuizQuestionIndex(currentQIndex + 1)}
                      className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>{t.quiz.nextQuestion}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!isStepPassed}
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[var(--accent-pass)] hover:opacity-90 text-white rounded-[2px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>
                        {nextTarget ? t.quiz.completeStepBtn : t.workspace.finishWrapUp}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </article>
        )}

        {/* Step Navigation Footer */}
        <div className="flex items-center justify-between gap-4 pt-1 pb-8">
          <button
            type="button"
            disabled={!prevTarget}
            onClick={handlePrevStep}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.workspace.previousStep}</span>
          </button>

          <button
            type="button"
            disabled={!isStepPassed}
            onClick={handleNextStep}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{nextTarget ? t.workspace.nextStep : t.workspace.finishWrapUp}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </main>

      {/* Desktop & Landscape Tablet Right AI Panel */}
      <aside
        aria-label={t.tutor.title}
        className="hidden lg:block border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] h-[calc(100vh-5.5rem)] sticky top-[5.5rem]"
      >
        {renderTutorContent()}
      </aside>

      {/* Mobile & Portrait Tablet History Drawer */}
      {mobileHistoryOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 flex justify-start"
          role="dialog"
          aria-modal="true"
          aria-label={t.workspace.historyTitle}
        >
          <div className="w-72 max-w-[85vw] h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] flex flex-col">
            <div className="h-11 px-3 border-b border-[var(--border-hairline)] flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label={t.common.close}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderHistoryRailContent()}</div>
          </div>
        </div>
      )}

      {/* Mobile & Portrait Tablet AI Bottom-Sheet Drawer */}
      {mobileAiOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.tutor.title}
        >
          <div className="h-[80vh] w-full bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] flex flex-col">
            <div className="h-10 px-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--text-muted)]">{t.tutor.title}</span>
              <button
                type="button"
                onClick={() => setMobileAiOpen(false)}
                aria-label={t.common.close}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderTutorContent()}</div>
          </div>
        </div>
      )}
    </div>
  );
};
