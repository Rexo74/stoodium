import React, { useEffect, useRef, useState } from 'react';
import { SAMPLE_DECKS } from './data/sampleDecks';
import {
  Deck,
  LearningStyle,
  PacingMode,
  SessionHistorySummary,
  StudySession,
  SubjectCategory,
} from './types/study';
import { buildWeakStepsDeck, detectInAppWebView, getTotalStepsCount } from './utils/studyLogic';
import { generateStudyDeck } from './utils/apiClient';
import {
  getSessionHistorySummaries,
  loadActiveSession,
  loadSessionRecords,
  loadTheme,
  saveSession,
  saveTheme,
  ThemeMode,
} from './utils/storage';
import { TopUtilityBar } from './components/TopUtilityBar';
import { Screen1LearningStyle } from './components/Screen1LearningStyle';
import { Screen2SubjectDuration } from './components/Screen2SubjectDuration';
import { Screen3TopicMateri } from './components/Screen3TopicMateri';
import { Screen4Workspace } from './components/Screen4Workspace';
import { Screen5WrapUp } from './components/Screen5WrapUp';
import { ScratchpadDrawer } from './components/ScratchpadDrawer';
import { JumpToStepDrawer } from './components/JumpToStepDrawer';
import { CheatSheetModal } from './components/CheatSheetModal';

type AppScreen = 'screen1' | 'screen2' | 'screen3' | 'screen4' | 'screen5';

function createSessionFromDeck(
  deck: Deck,
  opts: {
    learningStyleInput: string;
    preferredStyle: LearningStyle;
    subjectCategory: SubjectCategory;
    subtopic: string;
    pacingMode: PacingMode;
    isWeakDrill?: boolean;
  }
): StudySession {
  const now = Date.now();
  return {
    id: `sess-${now}-${Math.random().toString(36).slice(2, 6)}`,
    deck,
    learningStyleInput: opts.learningStyleInput,
    preferredStyle: opts.preferredStyle,
    subjectCategory: opts.subjectCategory,
    subtopic: opts.subtopic,
    pacingMode: opts.pacingMode,
    currentRoundIndex: 0,
    currentStepIndex: 0,
    outcomes: {},
    completedStepIds: [],
    scratchpad: '',
    tutorHistory: {},
    startedAt: now,
    updatedAt: now,
    isFinished: false,
    isWeakDrill: opts.isWeakDrill,
  };
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [screen, setScreen] = useState<AppScreen>('screen1');

  // Onboarding state
  const [learningStyleInput, setLearningStyleInput] = useState('');
  const [preferredStyle, setPreferredStyle] = useState<LearningStyle>('Visual');
  const [subjectCategory, setSubjectCategory] = useState<SubjectCategory>('IPA');
  const [customSubject, setCustomSubject] = useState('');
  const [pacingMode, setPacingMode] = useState<PacingMode>('balanced');
  const [subtopic, setSubtopic] = useState('');
  const [kisiKisi, setKisiKisi] = useState('');
  const [materi, setMateri] = useState('');

  // Generation & notices
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [inAppWarning, setInAppWarning] = useState<string | null>(null);
  const generateAbortRef = useRef<AbortController | null>(null);

  // Active & saved sessions
  const [activeSession, setActiveSession] = useState<StudySession | null>(null);
  const [resumeCandidate, setResumeCandidate] = useState<StudySession | null>(() =>
    loadActiveSession()
  );
  const [historySummaries, setHistorySummaries] = useState<SessionHistorySummary[]>(() =>
    getSessionHistorySummaries()
  );

  // Utility drawers
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);

  // Sync theme on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Detect in-app webviews and support ?autostart=1 for automated testing
  useEffect(() => {
    const webView = detectInAppWebView(navigator.userAgent);
    if (webView.isInApp) {
      setInAppWarning(webView.appName);
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const sample = SAMPLE_DECKS[0];
      const session = createSessionFromDeck(sample, {
        learningStyleInput: 'Visual / Diagram',
        preferredStyle: 'Visual',
        subjectCategory: sample.subjectCategory,
        subtopic: sample.deckTitle,
        pacingMode: 'balanced',
      });
      setActiveSession(session);
      saveSession(session);
      setHistorySummaries(getSessionHistorySummaries());
      setScreen('screen4');
    }
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'paper' : 'dark'));
  };

  const handleUpdateSession = (
    updater: StudySession | ((prev: StudySession) => StudySession)
  ) => {
    setActiveSession((prev) => {
      const next =
        typeof updater === 'function' ? (prev ? updater(prev) : null) : updater;
      if (!next) return prev;
      setResumeCandidate(next);
      saveSession(next);
      setHistorySummaries(getSessionHistorySummaries());
      return next;
    });
  };

  const handleLaunchSampleDeck = (deck: Deck) => {
    const session = createSessionFromDeck(deck, {
      learningStyleInput: learningStyleInput || preferredStyle,
      preferredStyle,
      subjectCategory: deck.subjectCategory,
      subtopic: deck.deckTitle,
      pacingMode,
    });
    handleUpdateSession(session);
    setScreen('screen4');
  };

  const handleResumeSession = () => {
    if (!resumeCandidate) return;
    setActiveSession(resumeCandidate);
    setScreen(resumeCandidate.isFinished ? 'screen5' : 'screen4');
  };

  const handleGenerateCustomDeck = async () => {
    setGenerateError(null);
    if (!subtopic.trim() && !kisiKisi.trim() && !materi.trim()) {
      setGenerateError('Enter a subtopic, kisi-kisi, or study notes to continue.');
      return;
    }

    generateAbortRef.current?.abort();
    const controller = new AbortController();
    generateAbortRef.current = controller;

    setIsGenerating(true);
    try {
      const generatedDeck = await generateStudyDeck(
        {
          learningStyleInput,
          preferredStyle,
          subjectCategory,
          subtopic,
          pacingMode,
          kisiKisi,
          materi,
        },
        setStatusNotice,
        controller.signal
      );

      const session = createSessionFromDeck(generatedDeck, {
        learningStyleInput: learningStyleInput || preferredStyle,
        preferredStyle,
        subjectCategory,
        subtopic: subtopic || generatedDeck.deckTitle,
        pacingMode,
      });
      handleUpdateSession(session);
      setScreen('screen4');
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Unable to generate study steps. Please try again.'
      );
    } finally {
      setIsGenerating(false);
      generateAbortRef.current = null;
    }
  };

  const handleCancelGenerate = () => {
    generateAbortRef.current?.abort();
    setIsGenerating(false);
  };

  const handleFinishSession = () => {
    if (!activeSession) return;
    handleUpdateSession({
      ...activeSession,
      isFinished: true,
      updatedAt: Date.now(),
    });
    setScreen('screen5');
  };

  const handleDrillWeakSteps = () => {
    if (!activeSession) return;
    const weakDeck = buildWeakStepsDeck(activeSession.deck, activeSession.outcomes);
    if (weakDeck.rounds.length === 0) return;

    const drillSession = createSessionFromDeck(weakDeck, {
      learningStyleInput: activeSession.learningStyleInput,
      preferredStyle: activeSession.preferredStyle,
      subjectCategory: activeSession.subjectCategory,
      subtopic: weakDeck.deckTitle,
      pacingMode: activeSession.pacingMode,
      isWeakDrill: true,
    });
    handleUpdateSession(drillSession);
    setScreen('screen4');
  };

  const handleSelectHistorySession = (sessionId: string) => {
    const records = loadSessionRecords();
    const found = records.find((s) => s.id === sessionId);
    if (found) {
      setActiveSession(found);
      setScreen(found.isFinished ? 'screen5' : 'screen4');
    }
  };

  const isWorkspaceActive = screen === 'screen4' && activeSession !== null;
  const progressPercent = activeSession
    ? Math.round(
        (activeSession.completedStepIds.length /
          Math.max(1, getTotalStepsCount(activeSession.deck))) *
          100
      )
    : 0;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TopUtilityBar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isWorkspaceActive={isWorkspaceActive}
        progressPercent={progressPercent}
        onOpenJumpDrawer={() => setJumpOpen(true)}
        onOpenScratchpad={() => setScratchpadOpen(true)}
        onOpenCheatSheet={() => setCheatSheetOpen(true)}
        onExitToStart={() => {
          setResumeCandidate(loadActiveSession());
          setScreen('screen1');
        }}
        statusNotice={statusNotice}
        inAppWarning={inAppWarning}
      />

      {screen === 'screen1' && (
        <Screen1LearningStyle
          learningStyleInput={learningStyleInput}
          preferredStyle={preferredStyle}
          onChangeInput={setLearningStyleInput}
          onSelectChip={(style, label) => {
            setPreferredStyle(style);
            setLearningStyleInput(label);
          }}
          onStart={() => setScreen('screen2')}
          resumeSession={resumeCandidate}
          onResumeSession={handleResumeSession}
          sampleDecks={SAMPLE_DECKS}
          onLaunchSampleDeck={handleLaunchSampleDeck}
        />
      )}

      {screen === 'screen2' && (
        <Screen2SubjectDuration
          subjectCategory={subjectCategory}
          customSubject={customSubject}
          pacingMode={pacingMode}
          onSelectSubject={setSubjectCategory}
          onChangeCustomSubject={setCustomSubject}
          onSelectPacing={setPacingMode}
          onBack={() => setScreen('screen1')}
          onContinue={() => setScreen('screen3')}
        />
      )}

      {screen === 'screen3' && (
        <Screen3TopicMateri
          subjectCategory={subjectCategory}
          subtopic={subtopic}
          kisiKisi={kisiKisi}
          materi={materi}
          isGenerating={isGenerating}
          errorMessage={generateError}
          onChangeSubtopic={setSubtopic}
          onChangeKisiKisi={setKisiKisi}
          onChangeMateri={setMateri}
          onBack={() => setScreen('screen2')}
          onGenerate={handleGenerateCustomDeck}
          onCancelGenerate={handleCancelGenerate}
          onStatusNotice={setStatusNotice}
        />
      )}

      {screen === 'screen4' && activeSession && (
        <Screen4Workspace
          session={activeSession}
          historySummaries={historySummaries}
          onUpdateSession={handleUpdateSession}
          onSelectHistorySession={handleSelectHistorySession}
          onFinishSession={handleFinishSession}
          onStatusNotice={setStatusNotice}
        />
      )}

      {screen === 'screen5' && activeSession && (
        <Screen5WrapUp
          session={activeSession}
          onDrillWeakSteps={handleDrillWeakSteps}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
          onNewSession={() => {
            setResumeCandidate(loadActiveSession());
            setScreen('screen1');
          }}
        />
      )}

      {activeSession && (
        <>
          <ScratchpadDrawer
            isOpen={scratchpadOpen}
            onClose={() => setScratchpadOpen(false)}
            scratchpad={activeSession.scratchpad}
            onChangeScratchpad={(val) =>
              handleUpdateSession((prev) => ({
                ...prev,
                scratchpad: val,
                updatedAt: Date.now(),
              }))
            }
          />

          <JumpToStepDrawer
            isOpen={jumpOpen}
            onClose={() => setJumpOpen(false)}
            deck={activeSession.deck}
            pacingMode={activeSession.pacingMode}
            currentRoundIndex={activeSession.currentRoundIndex}
            currentStepIndex={activeSession.currentStepIndex}
            outcomes={activeSession.outcomes}
            completedStepIds={activeSession.completedStepIds}
            onJump={(rIdx, sIdx) =>
              handleUpdateSession((prev) => ({
                ...prev,
                currentRoundIndex: rIdx,
                currentStepIndex: sIdx,
                updatedAt: Date.now(),
              }))
            }
          />

          <CheatSheetModal
            isOpen={cheatSheetOpen}
            onClose={() => setCheatSheetOpen(false)}
            session={activeSession}
          />
        </>
      )}
    </div>
  );
}
