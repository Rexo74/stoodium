import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  History as HistoryIcon,
  ImagePlus,
  Layers,
  Loader2,
  Minimize2,
  Plus,
  RefreshCw,
  Scissors,
  Send,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import {
  LearningStyle,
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
import {
  askSideTutor,
  generateStepPhoto,
  StatusCallback,
  transformStudyStep,
} from '../utils/apiClient';
import { RichText } from './RichText';

interface Screen4WorkspaceProps {
  session: StudySession;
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
  session,
  historySummaries,
  onUpdateSession,
  onSelectHistorySession,
  onFinishSession,
  onStatusNotice,
}) => {
  const { deck, currentRoundIndex, currentStepIndex, outcomes, completedStepIds, pacingMode } =
    session;

  const currentRound = deck.rounds[currentRoundIndex];
  const currentStep = currentRound?.steps[currentStepIndex];

  const [showSource, setShowSource] = useState(false);
  const [isTransforming, setIsTransforming] = useState<string | null>(null);
  const [transformError, setTransformError] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const [tutorInput, setTutorInput] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);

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

  if (!currentRound || !currentStep) {
    return null;
  }

  const outcome = outcomes[currentStep.id] ?? {
    status: 'unattempted',
    attempts: 0,
    selectedOptionIndex: null,
    latestWrongAnswer: null,
  };

  const isStepPassed =
    outcome.status === 'passed_first_try' || outcome.status === 'needed_retry';
  const nextTarget = getNextStepTarget(deck, currentRoundIndex, currentStepIndex);
  const prevTarget = getPrevStepTarget(deck, currentRoundIndex, currentStepIndex);

  const totalSteps = getTotalStepsCount(deck);
  const globalStepNum = getGlobalStepNumber(deck, currentRoundIndex, currentStepIndex);

  const stepTutorMessages: TutorMessage[] = session.tutorHistory[currentStep.id] ?? [];

  const handleSelectOption = (optionIdx: number) => {
    if (isStepPassed) return;

    const isCorrect = optionIdx === currentStep.check.correctIndex;
    const stepId = currentStep.id;
    const chosenText = currentStep.check.options[optionIdx];

    onUpdateSession((prev) => {
      const prevOutcome = prev.outcomes[stepId] ?? {
        status: 'unattempted',
        attempts: 0,
        selectedOptionIndex: null,
        latestWrongAnswer: null,
      };
      const prevAttempts = prevOutcome.attempts;
      const nextAttempts = prevAttempts + 1;

      const nextStatus = isCorrect
        ? prevAttempts === 0
          ? 'passed_first_try'
          : 'needed_retry'
        : prevOutcome.status;

      const updatedCompleted =
        isCorrect && !prev.completedStepIds.includes(stepId)
          ? [...prev.completedStepIds, stepId]
          : prev.completedStepIds;

      return {
        ...prev,
        outcomes: {
          ...prev.outcomes,
          [stepId]: {
            status: nextStatus,
            attempts: nextAttempts,
            selectedOptionIndex: optionIdx,
            latestWrongAnswer: isCorrect ? prevOutcome.latestWrongAnswer : chosenText,
          },
        },
        completedStepIds: updatedCompleted,
        updatedAt: Date.now(),
      };
    });
  };

  const handleNext = () => {
    if (!isStepPassed) return;
    if (nextTarget) {
      onUpdateSession((prev) => ({
        ...prev,
        currentRoundIndex: nextTarget.roundIndex,
        currentStepIndex: nextTarget.stepIndex,
        updatedAt: Date.now(),
      }));
    } else {
      onFinishSession();
    }
  };

  const handlePrev = () => {
    if (!prevTarget) return;
    onUpdateSession((prev) => ({
      ...prev,
      currentRoundIndex: prevTarget.roundIndex,
      currentStepIndex: prevTarget.stepIndex,
      updatedAt: Date.now(),
    }));
  };

  const handleJump = (rIdx: number, sIdx: number) => {
    onUpdateSession((prev) => ({
      ...prev,
      currentRoundIndex: rIdx,
      currentStepIndex: sIdx,
      updatedAt: Date.now(),
    }));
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

      const outcomes = { ...prev.outcomes };
      if (!keptIds.has(replacedId)) {
        delete outcomes[replacedId];
      }

      return {
        ...prev,
        deck: { ...prev.deck, rounds: newRounds },
        completedStepIds,
        outcomes,
        updatedAt: Date.now(),
      };
    });
  };

  const handleSwitchStyle = async () => {
    setTransformError(null);
    const currentIndex = STYLE_CYCLE.indexOf(currentStep.style);
    const targetStyle = STYLE_CYCLE[(currentIndex + 1) % STYLE_CYCLE.length];

    // Offline pre-authored variants for zero-setup Sample Decks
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
        },
        onStatusNotice
      );
      if (result.step) {
        replaceCurrentStep([{ ...currentStep, ...result.step, id: currentStep.id }]);
      }
    } catch (err) {
      if (deck.isSampleDeck) {
        // Offline deterministic fallback only for built-in sample decks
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
        headline: `${currentStep.headline} (1/2: Mental Model)`,
        body: part1Body,
        check: {
          question: `Core check on "${currentStep.kisiKisiTarget}": Does this mental model match the key principle?`,
          options: [
            'Yes — reviewed the visual diagram and core rule',
            currentStep.check.options[1] || 'Alternative distractor A',
            currentStep.check.options[2] || 'Alternative distractor B',
            currentStep.check.options[3] || 'Alternative distractor C',
          ],
          correctIndex: 0,
          trapExplanation: 'Confirm the visual rule first before solving the application check in Part 2.',
        },
      };
      const micro2: StudyStep = {
        ...currentStep,
        id: `${currentStep.id}-b`,
        headline: `${currentStep.headline} (2/2: Application)`,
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
    const nextHistory = [...stepTutorMessages, userMsg];

    onUpdateSession((prev) => ({
      ...prev,
      tutorHistory: {
        ...prev.tutorHistory,
        [stepId]: [...(prev.tutorHistory[stepId] ?? []), userMsg],
      },
      updatedAt: Date.now(),
    }));

    // Offline instant hints for Sample Decks when using Quick Triggers
    if (deck.isSampleDeck && trigger && currentStep.offlineTutorHints && !expand) {
      const hints = currentStep.offlineTutorHints;
      let offlineReply: string | undefined;
      if (trigger === 'Explain Simpler') offlineReply = hints.simpler;
      else if (trigger === 'Real-World Example') offlineReply = hints.example;
      else if (trigger === 'Why Did I Miss That?') {
        offlineReply = outcome.latestWrongAnswer
          ? `You picked "${outcome.latestWrongAnswer}". ${hints.whyMissed || currentStep.check.trapExplanation}`
          : hints.whyMissed || currentStep.check.trapExplanation;
      } else if (trigger === '1-Question Check') offlineReply = hints.extraCheck;

      if (offlineReply) {
        const aiMsg: TutorMessage = {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: offlineReply,
          timestamp: Date.now(),
        };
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
          latestWrongAnswer: outcome.latestWrongAnswer,
          trigger,
          userMessage,
          expand,
          history: nextHistory,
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
          History
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
          {completedStepIds.length}/{totalSteps}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
        <div className="p-2 space-y-1">
          <div className="px-1 py-1 font-mono text-[11px] text-[var(--text-muted)]">
            Current Steps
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
                        <span className="text-[var(--accent-pass)]">Pass</span>
                      )}
                      {stepOut?.status === 'needed_retry' && (
                        <span className="text-[var(--accent-warn)]">Retry</span>
                      )}
                    </div>
                    <div className="truncate mt-0.5">{step.headline}</div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {historySummaries.length > 1 && (
          <div className="p-2 space-y-1">
            <div className="px-1 py-1 font-mono text-[11px] text-[var(--text-muted)]">
              Past Sessions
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
                    {h.completedCount}/{h.totalSteps} steps
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderTutorContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
        <span className="font-display text-xs font-bold text-[var(--text-primary)]">
          AI
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)] truncate">
          Step {globalStepNum} Context
        </span>
      </div>

      <div className="p-2.5 border-b border-[var(--border-hairline)] grid grid-cols-2 gap-1.5">
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() => sendTutorQuery('Explain this step simpler.', 'Explain Simpler')}
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          Explain Simpler
        </button>
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() => sendTutorQuery('Give me a concrete real-world example.', 'Real-World Example')}
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          Real-World Example
        </button>
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() =>
            sendTutorQuery(
              outcome.latestWrongAnswer
                ? `Why was "${outcome.latestWrongAnswer}" wrong?`
                : 'What is the main exam trap in this check?',
              'Why Did I Miss That?'
            )
          }
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          Why Did I Miss That?
        </button>
        <button
          type="button"
          disabled={isTutorLoading}
          onClick={() => sendTutorQuery('Give me one quick extra practice question.', '1-Question Check')}
          className="px-2 py-1.5 text-[11px] font-medium text-left border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
        >
          1-Question Check
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {stepTutorMessages.length === 0 ? (
          <div className="p-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] text-xs text-[var(--text-muted)] space-y-1.5">
            <div className="font-medium text-[var(--text-primary)]">
              Context-aware tutor ready
            </div>
            <p className="leading-relaxed">
              Sees your current step, kisi-kisi target, {pacingMode} pacing, and any missed check option.
            </p>
          </div>
        ) : (
          stepTutorMessages.map((msg) => (
            <div
              key={msg.id}
              className={`p-2.5 border rounded-[2px] text-xs space-y-1.5 ${
                msg.role === 'user'
                  ? 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] ml-4'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] mr-2'
              }`}
            >
              <div className="font-mono text-[10px] text-[var(--text-muted)]">
                {msg.role === 'user' ? 'You' : 'AI Tutor'}
              </div>
              <RichText text={msg.text} className="text-xs" />
              {msg.role === 'assistant' && !msg.expanded && (
                <button
                  type="button"
                  disabled={isTutorLoading}
                  onClick={() =>
                    sendTutorQuery('Expand that explanation in more detail.', undefined, true)
                  }
                  className="font-mono text-[11px] text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  Expand explanation
                </button>
              )}
            </div>
          ))
        )}

        {isTutorLoading && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>Thinking...</span>
          </div>
        )}

        {tutorError && (
          <div className="p-2 border border-[var(--accent-fail)] text-xs text-[var(--accent-fail)] rounded-[2px]">
            {tutorError}
          </div>
        )}
      </div>

      <form
        onSubmit={handleTutorSubmit}
        className="p-2.5 border-t border-[var(--border-hairline)] flex items-center gap-2 bg-[var(--bg-surface)]"
      >
        <label htmlFor="side-ai-input" className="sr-only">
          Ask Side AI Tutor
        </label>
        <input
          id="side-ai-input"
          type="text"
          value={tutorInput}
          onChange={(e) => setTutorInput(e.target.value)}
          placeholder="Ask about this step..."
          className="flex-1 px-2.5 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
        <button
          type="submit"
          disabled={isTutorLoading || !tutorInput.trim()}
          aria-label="Send question to AI Tutor"
          className="p-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] disabled:opacity-40 cursor-pointer"
        >
          {tutorInput.trim() ? <Send className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-3.25rem)] flex flex-col lg:grid lg:grid-cols-[224px_minmax(0,1fr)_340px] xl:grid-cols-[240px_minmax(0,1fr)_380px]">
      {/* Desktop & Landscape Tablet Left History Strip */}
      <aside
        aria-label="Session History"
        className="hidden lg:block border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] h-[calc(100vh-3.25rem)] sticky top-[3.25rem]"
      >
        {renderHistoryRailContent()}
      </aside>

      {/* Mobile & Portrait Tablet Drawer Bar */}
      <div className="lg:hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileHistoryOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)]"
        >
          <HistoryIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          <span>History</span>
        </button>
        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
          Round {currentRoundIndex + 1}/{deck.rounds.length} · Step {currentStepIndex + 1}/
          {currentRound.steps.length}
        </span>
        <button
          type="button"
          onClick={() => setMobileAiOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-white rounded-[2px]"
        >
          <span>AI Tutor</span>
        </button>
      </div>

      {/* Center Main Step Stage (~60%) */}
      <main className="flex-1 px-4 sm:px-8 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Round & Step Counter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
          <div className="space-y-0.5">
            <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              Round {currentRoundIndex + 1} of {deck.rounds.length} · Step{' '}
              {currentStepIndex + 1} of {currentRound.steps.length} · {currentRound.roundTitle}
            </div>
            <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {deck.deckTitle}
            </div>
          </div>

          {isRapidRecall && (
            <div className="flex items-center gap-2 px-2.5 py-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] font-mono text-xs tabular-nums">
              <Timer className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Rapid Recall: {recallSeconds}s</span>
            </div>
          )}
        </div>

        {/* Main Step Card */}
        <article className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
          {/* Source Tag + View Source Toggle */}
          <div className="px-5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="font-mono text-xs text-[var(--text-muted)] leading-snug">
              <span className="text-[var(--text-primary)] font-medium">Kisi-Kisi: </span>
              {currentStep.kisiKisiTarget}
            </div>
            <button
              type="button"
              onClick={() => setShowSource((v) => !v)}
              aria-expanded={showSource}
              className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Source</span>
              {showSource ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {showSource && (
            <div className="px-5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs space-y-1">
              <div className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                {currentStep.isExternalKnowledge
                  ? 'Source: General Subject Knowledge (not found in your uploaded notes)'
                  : 'Source: From Your Notes (Materi)'}
              </div>
              <p className="text-[var(--text-muted)] leading-relaxed">
                {currentStep.sourceNoteSnippet ||
                  'Generated directly from syllabus learning outcomes for this topic.'}
              </p>
            </div>
          )}

          {/* Step Content Body */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="font-mono text-xs text-[var(--text-muted)]">
                  Step {globalStepNum} · {currentStep.style} Style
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
                  <span>Switch Style</span>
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
                  <span>Split Step</span>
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
                  <span>Shorten</span>
                </button>
              </div>
            </div>

            {transformError && (
              <div className="p-2.5 border border-[var(--accent-fail)] text-xs text-[var(--accent-fail)] rounded-[2px]">
                {transformError}
              </div>
            )}

            {/* Gambaran Materi / Visual Overview */}
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] overflow-hidden">
              <div className="px-3 py-1.5 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  Gambaran Materi (Visual Overview)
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
                  <span>{currentStep.generatedImageUrl ? 'Regenerate Visual' : 'Create Visual'}</span>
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
                    alt={`Visual diagram for ${currentStep.headline}`}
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

            {/* Praktek / Active Practice Block */}
            <div className="p-3.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] rounded-[2px] space-y-1">
              <div className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                Praktek Action
              </div>
              <div className="text-xs leading-relaxed text-[var(--text-primary)]">
                <RichText text={currentStep.praktekAction} />
              </div>
            </div>
          </div>

          {/* Mandatory Action Check */}
          <div className="p-5 sm:p-6 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                Mandatory Action Check
              </div>
              {isStepPassed ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-pass)]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {outcome.status === 'passed_first_try'
                      ? 'Verified Pass · First Try'
                      : 'Verified Pass · After Retry'}
                  </span>
                </span>
              ) : (
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  Answer to unlock Next Step
                </span>
              )}
            </div>

            <div className="text-sm font-medium text-[var(--text-primary)] leading-snug">
              <RichText text={currentStep.check.question} />
            </div>

            <div className="space-y-2" role="radiogroup" aria-label="Step comprehension check">
              {currentStep.check.options.map((opt, idx) => {
                const isSelected = outcome.selectedOptionIndex === idx;
                const isCorrectOption = idx === currentStep.check.correctIndex;
                const showPass = isSelected && isCorrectOption;
                const showFail = isSelected && !isCorrectOption;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-3 border rounded-[2px] text-sm transition-colors flex items-start gap-3 cursor-pointer ${
                      showPass
                        ? 'bg-[var(--bg-surface)] border-[var(--accent-pass)] text-[var(--text-primary)]'
                        : showFail
                          ? 'bg-[var(--bg-surface)] border-[var(--accent-fail)] text-[var(--text-primary)]'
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

            {outcome.selectedOptionIndex !== null &&
              outcome.selectedOptionIndex !== currentStep.check.correctIndex && (
                <div
                  role="alert"
                  className="p-3 border border-[var(--accent-fail)] bg-[var(--bg-surface)] rounded-[2px] text-xs space-y-1"
                >
                  <div className="font-mono font-semibold text-[var(--accent-fail)]">
                    Not quite — Check the trap
                  </div>
                  <div className="text-[var(--text-primary)] leading-relaxed">
                    <RichText text={currentStep.check.trapExplanation} />
                  </div>
                </div>
              )}

            {isStepPassed && (
              <div className="p-3 border border-[var(--accent-pass)] bg-[var(--bg-surface)] rounded-[2px] text-xs space-y-1">
                <div className="font-mono font-semibold text-[var(--accent-pass)]">
                  Concept Locked In
                </div>
                <div className="text-[var(--text-primary)] leading-relaxed">
                  <RichText text={currentStep.check.trapExplanation} />
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Step Navigation Footer */}
        <div className="flex items-center justify-between gap-4 pt-1 pb-8">
          <button
            type="button"
            disabled={!prevTarget}
            onClick={handlePrev}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            disabled={!isStepPassed}
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{nextTarget ? 'Next Step' : 'Finish & Wrap Up'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </main>

      {/* Desktop & Landscape Tablet Right AI Panel (~30%) */}
      <aside
        aria-label="Side AI Tutor"
        className="hidden lg:block border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] h-[calc(100vh-3.25rem)] sticky top-[3.25rem]"
      >
        {renderTutorContent()}
      </aside>

      {/* Mobile & Portrait Tablet History Drawer */}
      {mobileHistoryOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 flex justify-start"
          role="dialog"
          aria-modal="true"
          aria-label="History Drawer"
        >
          <div className="w-72 max-w-[85vw] h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] flex flex-col">
            <div className="h-11 px-3 border-b border-[var(--border-hairline)] flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label="Close History Drawer"
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
          aria-label="AI Tutor Drawer"
        >
          <div className="h-[75vh] w-full bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] flex flex-col">
            <div className="h-10 px-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--text-muted)]">Side AI Tutor</span>
              <button
                type="button"
                onClick={() => setMobileAiOpen(false)}
                aria-label="Close AI Tutor Drawer"
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
