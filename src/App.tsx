import React, { useEffect, useRef, useState } from 'react';
import { SAMPLE_DECKS } from './data/sampleDecks';
import {
  AppLanguage,
  ChatThread,
  Deck,
  DemoUser,
  LearningStyle,
  PacingMode,
  SessionHistorySummary,
  StudySession,
  SubjectCategory,
  TeacherMaterialPack,
  UserRole,
} from './types/study';
import { buildWeakStepsDeck, detectInAppWebView, getTotalStepsCount } from './utils/studyLogic';
import { generateStudyDeck } from './utils/apiClient';
import {
  deleteSessionRecord,
  getSessionHistorySummaries,
  loadActiveSession,
  loadChatThreads,
  loadDemoUser,
  loadLanguage,
  loadSessionRecords,
  loadTheme,
  renameSessionRecord,
  saveChatThreads,
  saveDemoUser,
  saveLanguage,
  saveSession,
  saveTheme,
  ThemeMode,
} from './utils/storage';
import { getTranslations } from './i18n/translations';
import { TopUtilityBar } from './components/TopUtilityBar';
import { ProcessStageId } from './components/ProcessStepper';
import { Screen0Auth } from './components/Screen0Auth';
import { Screen1LearningStyle } from './components/Screen1LearningStyle';
import { Screen2SubjectDuration } from './components/Screen2SubjectDuration';
import { Screen3TopicMateri } from './components/Screen3TopicMateri';
import { Screen4Workspace } from './components/Screen4Workspace';
import { Screen5WrapUp } from './components/Screen5WrapUp';
import { TeacherStudio } from './components/TeacherStudio';
import { ScratchpadDrawer } from './components/ScratchpadDrawer';
import { JumpToStepDrawer } from './components/JumpToStepDrawer';
import { CheatSheetModal } from './components/CheatSheetModal';
import { LeftSessionHistorySidebar } from './components/LeftSessionHistorySidebar';

type AppScreen = 'screen0' | 'screen1' | 'screen2' | 'screen3' | 'screen4' | 'screen5';

function createSessionFromDeck(
  deck: Deck,
  opts: {
    language: AppLanguage;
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
    language: opts.language,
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
  const [language, setLanguage] = useState<AppLanguage>(() => loadLanguage());
  const [user, setUser] = useState<DemoUser | null>(() => loadDemoUser());
  const [guestRole, setGuestRole] = useState<UserRole>(() => loadDemoUser()?.role ?? 'student');

  // Require Login/Sign-Up first to unlock "How do you learn?" (without making login a stepper stage)
  const [screen, setScreen] = useState<AppScreen>(() => (loadDemoUser() ? 'screen1' : 'screen0'));
  const [returnScreen, setReturnScreen] = useState<AppScreen>('screen1');
  const [workspaceMode, setWorkspaceMode] = useState<'study' | 'quiz'>('study');
  const [maxReachedOrder, setMaxReachedOrder] = useState<number>(0);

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

  // Utility drawers, left Subject/Session History sidebar & AI Tutor threads
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [leftHistoryOpen, setLeftHistoryOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => loadChatThreads());
  const [activeThreadId, setActiveThreadId] = useState<string | null>(() => {
    const existing = loadChatThreads();
    return existing[0]?.id ?? null;
  });

  const handlePersistChatThreads = (updater: (prev: ChatThread[]) => ChatThread[]) => {
    setChatThreads((prev) => {
      const next = updater(prev);
      saveChatThreads(next);
      return next;
    });
  };

  const t = getTranslations(language);
  const activeRole: UserRole = user?.role ?? guestRole;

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

  // Sync language on <html> and persist
  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
    saveLanguage(language);
  }, [language]);

  // Keep maxReachedOrder updated cleanly as user moves forward (0..4)
  useEffect(() => {
    if (screen === 'screen1' || screen === 'screen2') {
      setMaxReachedOrder((prev) => Math.max(prev, 0));
    } else if (screen === 'screen3') {
      setMaxReachedOrder((prev) => Math.max(prev, 1));
    } else if (screen === 'screen4') {
      setMaxReachedOrder((prev) => Math.max(prev, workspaceMode === 'quiz' ? 3 : 2));
    } else if (screen === 'screen5') {
      setMaxReachedOrder((prev) => Math.max(prev, 4));
    }
  }, [screen, workspaceMode]);

  // Detect in-app webviews and support ?autostart=1 for automated testing
  useEffect(() => {
    const webView = detectInAppWebView(navigator.userAgent);
    if (webView.isInApp) {
      setInAppWarning(webView.appName);
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const demoUser: DemoUser = {
        name: 'Demo Student',
        email: 'student.demo@studium.ai',
        role: 'student',
        loggedInAt: Date.now(),
      };
      setUser(demoUser);
      setGuestRole('student');
      saveDemoUser(demoUser);
      const sample = SAMPLE_DECKS[0];
      const session = createSessionFromDeck(sample, {
        language: loadLanguage(),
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
      setWorkspaceMode('study');
      setMaxReachedOrder(2);
    }
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'paper' : 'dark'));
  };

  const handleUnlockUser = (nextUser: DemoUser) => {
    setUser(nextUser);
    setGuestRole(nextUser.role);
    saveDemoUser(nextUser);
    setScreen(returnScreen === 'screen0' ? 'screen1' : returnScreen);
  };

  const handleSwitchRole = (role: UserRole) => {
    setGuestRole(role);
    if (user) {
      const updated: DemoUser = { ...user, role };
      setUser(updated);
      saveDemoUser(updated);
    }
    if (role === 'student' && screen === 'screen0') {
      setScreen('screen1');
    }
  };

  const handleOpenAuth = () => {
    if (screen !== 'screen0') {
      setReturnScreen(screen);
    }
    setScreen('screen0');
  };

  const handleSignOut = () => {
    setUser(null);
    saveDemoUser(null);
    setScreen('screen0');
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
      language,
      learningStyleInput: learningStyleInput || preferredStyle,
      preferredStyle,
      subjectCategory: deck.subjectCategory,
      subtopic: deck.deckTitle,
      pacingMode,
    });
    handleUpdateSession(session);
    setWorkspaceMode('study');
    setScreen('screen4');
  };

  const handleResumeSession = () => {
    if (!resumeCandidate) return;
    setActiveSession(resumeCandidate);
    setWorkspaceMode('study');
    setScreen(resumeCandidate.isFinished ? 'screen5' : 'screen4');
  };

  const handleGenerateCustomDeck = async () => {
    setGenerateError(null);
    if (!subtopic.trim() && !kisiKisi.trim() && !materi.trim()) {
      setGenerateError(t.screen3.validationEmpty);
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
          language,
        },
        setStatusNotice,
        controller.signal
      );

      const session = createSessionFromDeck(generatedDeck, {
        language,
        learningStyleInput: learningStyleInput || preferredStyle,
        preferredStyle,
        subjectCategory,
        subtopic: subtopic || generatedDeck.deckTitle,
        pacingMode,
      });
      handleUpdateSession(session);
      setWorkspaceMode('study');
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
      language,
      learningStyleInput: activeSession.learningStyleInput,
      preferredStyle: activeSession.preferredStyle,
      subjectCategory: activeSession.subjectCategory,
      subtopic: weakDeck.deckTitle,
      pacingMode: activeSession.pacingMode,
      isWeakDrill: true,
    });
    handleUpdateSession(drillSession);
    setWorkspaceMode('study');
    setScreen('screen4');
  };

  const handleSelectHistorySession = (sessionId: string) => {
    const records = loadSessionRecords();
    const found = records.find((s) => s.id === sessionId);
    if (found) {
      setActiveSession(found);
      setResumeCandidate(found);
      setWorkspaceMode('study');
      setScreen(found.isFinished ? 'screen5' : 'screen4');
    }
  };

  const handleRenameHistorySession = (sessionId: string, newTitle: string) => {
    renameSessionRecord(sessionId, newTitle);
    setHistorySummaries(getSessionHistorySummaries());
    setActiveSession((prev) =>
      prev && prev.id === sessionId
        ? { ...prev, deck: { ...prev.deck, deckTitle: newTitle.trim() } }
        : prev
    );
    setResumeCandidate((prev) =>
      prev && prev.id === sessionId
        ? { ...prev, deck: { ...prev.deck, deckTitle: newTitle.trim() } }
        : prev
    );
  };

  const handleDeleteHistorySession = (sessionId: string) => {
    deleteSessionRecord(sessionId);
    setHistorySummaries(getSessionHistorySummaries());
    if (activeSession?.id === sessionId) {
      const nextActive = loadActiveSession();
      setActiveSession(nextActive);
      setResumeCandidate(nextActive);
      if (!nextActive && (screen === 'screen4' || screen === 'screen5')) {
        setScreen('screen1');
      }
    } else {
      setResumeCandidate(loadActiveSession());
    }
  };

  const handleStartNewSessionFromHistory = () => {
    setResumeCandidate(loadActiveSession());
    setGuestRole('student');
    if (user && user.role !== 'student') {
      const updatedUser: DemoUser = { ...user, role: 'student' };
      setUser(updatedUser);
      saveDemoUser(updatedUser);
    }
    setScreen('screen1');
  };

  const handlePreviewTeacherPack = (pack: TeacherMaterialPack) => {
    setGuestRole('student');
    if (user) {
      const updatedUser: DemoUser = { ...user, role: 'student' };
      setUser(updatedUser);
      saveDemoUser(updatedUser);
    }

    setSubjectCategory(pack.subject);
    setCustomSubject(pack.subject);
    setSubtopic(pack.topic);
    setKisiKisi(pack.learningObjectives.map((o, i) => `${i + 1}. ${o}`).join('\n'));
    setMateri(pack.bahanMateri);
    setMaxReachedOrder((prev) => Math.max(prev, 1));
    setScreen('screen3');
  };

  const handleSelectStepperStage = (stage: ProcessStageId) => {
    if (stage === 'stylePace') {
      setScreen('screen1');
    } else if (stage === 'topicNotes') {
      setScreen('screen3');
    } else if (stage === 'studySteps' && activeSession) {
      setWorkspaceMode('study');
      setScreen('screen4');
    } else if (stage === 'quiz' && activeSession) {
      setWorkspaceMode('quiz');
      setScreen('screen4');
    } else if (stage === 'wrapUp' && activeSession) {
      setScreen('screen5');
    }
  };

  const activeStage: ProcessStageId =
    screen === 'screen1' || screen === 'screen2' || screen === 'screen0'
      ? 'stylePace'
      : screen === 'screen3'
        ? 'topicNotes'
        : screen === 'screen4'
          ? workspaceMode === 'quiz'
            ? 'quiz'
            : 'studySteps'
          : 'wrapUp';

  const isUnlocked = user !== null;
  const isStudentMode = isUnlocked && activeRole === 'student' && screen !== 'screen0';
  const isWorkspaceActive = isStudentMode && screen === 'screen4' && activeSession !== null;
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
        language={language}
        onChangeLanguage={setLanguage}
        user={user}
        activeRole={activeRole}
        onSwitchRole={handleSwitchRole}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
        isWorkspaceActive={isWorkspaceActive}
        progressPercent={progressPercent}
        leftSidebarOpen={leftHistoryOpen}
        onToggleLeftSidebar={() => setLeftHistoryOpen((prev) => !prev)}
        onOpenJumpDrawer={() => setJumpOpen(true)}
        onOpenScratchpad={() => setScratchpadOpen(true)}
        onOpenCheatSheet={() => setCheatSheetOpen(true)}
        onExitToStart={() => {
          setResumeCandidate(loadActiveSession());
          setScreen('screen1');
        }}
        statusNotice={statusNotice}
        inAppWarning={inAppWarning}
        showStepper={isStudentMode}
        activeStage={activeStage}
        maxReachedOrder={maxReachedOrder}
        hasActiveSession={activeSession !== null}
        isSessionFinished={Boolean(activeSession?.isFinished)}
        isOnStep2={screen === 'screen2'}
        onSelectStage={handleSelectStepperStage}
      />

      {/* Visual Sign-In / Sign-Up Gate (unlocks How do you learn?, never shown as a stepper step) */}
      {(!isUnlocked || screen === 'screen0') && (
        <Screen0Auth
          language={language}
          currentUser={user}
          hasActiveSession={activeSession !== null}
          onUnlock={handleUnlockUser}
          onReturnToSession={
            isUnlocked
              ? () => {
                  if (activeRole === 'teacher') {
                    setScreen('screen1');
                  } else if (returnScreen !== 'screen0') {
                    setScreen(returnScreen);
                  } else if (activeSession) {
                    setScreen(activeSession.isFinished ? 'screen5' : 'screen4');
                  } else {
                    setScreen('screen1');
                  }
                }
              : undefined
          }
        />
      )}

      {/* Unlocked Views with Collapsible LEFT Subject & Study Session History Sidebar (Steps 1–3, Wrap-Up & Teacher) */}
      {isUnlocked && screen !== 'screen0' && !(isStudentMode && screen === 'screen4') && (
        <div className="flex items-start">
          <LeftSessionHistorySidebar
            language={language}
            historySummaries={historySummaries}
            activeSessionId={activeSession?.id ?? resumeCandidate?.id ?? null}
            onSelectSession={handleSelectHistorySession}
            onNewSession={handleStartNewSessionFromHistory}
            onRenameSession={handleRenameHistorySession}
            onDeleteSession={handleDeleteHistorySession}
            isOpen={leftHistoryOpen}
            onClose={() => setLeftHistoryOpen(false)}
          />

          <div className="flex-1 min-w-0">
            {activeRole === 'teacher' && (
              <TeacherStudio
                language={language}
                onStatusNotice={setStatusNotice}
                onPreviewInStudentMode={handlePreviewTeacherPack}
              />
            )}

            {isStudentMode && screen === 'screen1' && (
              <Screen1LearningStyle
                language={language}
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
                hasActiveSession={activeSession !== null}
                onReturnToSession={() =>
                  setScreen(activeSession?.isFinished ? 'screen5' : 'screen4')
                }
                sampleDecks={SAMPLE_DECKS}
                onLaunchSampleDeck={handleLaunchSampleDeck}
              />
            )}

            {isStudentMode && screen === 'screen2' && (
              <Screen2SubjectDuration
                language={language}
                subjectCategory={subjectCategory}
                customSubject={customSubject}
                pacingMode={pacingMode}
                onSelectSubject={setSubjectCategory}
                onChangeCustomSubject={setCustomSubject}
                onSelectPacing={setPacingMode}
                onBack={() => setScreen('screen1')}
                onContinue={() => setScreen('screen3')}
                hasActiveSession={activeSession !== null}
                onReturnToSession={() =>
                  setScreen(activeSession?.isFinished ? 'screen5' : 'screen4')
                }
              />
            )}

            {isStudentMode && screen === 'screen3' && (
              <Screen3TopicMateri
                language={language}
                subjectCategory={subjectCategory}
                subtopic={subtopic}
                kisiKisi={kisiKisi}
                materi={materi}
                isGenerating={isGenerating}
                errorMessage={generateError}
                onChangeSubject={(subj) => {
                  setSubjectCategory(subj);
                  if (!['IPA', 'IPS', 'Bahasa', 'Matematika'].includes(subj)) {
                    setCustomSubject(subj);
                  }
                }}
                onChangeSubtopic={setSubtopic}
                onChangeKisiKisi={setKisiKisi}
                onChangeMateri={setMateri}
                onBack={() => setScreen('screen2')}
                onGenerate={handleGenerateCustomDeck}
                onCancelGenerate={handleCancelGenerate}
                onStatusNotice={setStatusNotice}
                hasActiveSession={activeSession !== null}
                onReturnToSession={() =>
                  setScreen(activeSession?.isFinished ? 'screen5' : 'screen4')
                }
              />
            )}

            {isStudentMode && screen === 'screen5' && activeSession && (
              <Screen5WrapUp
                language={language}
                session={activeSession}
                onDrillWeakSteps={handleDrillWeakSteps}
                onOpenCheatSheet={() => setCheatSheetOpen(true)}
                onNewSession={() => {
                  setResumeCandidate(loadActiveSession());
                  setScreen('screen1');
                }}
              />
            )}
          </div>
        </div>
      )}

      {isStudentMode && screen === 'screen4' && activeSession && (
        <Screen4Workspace
          language={language}
          session={activeSession}
          workspaceMode={workspaceMode}
          onChangeWorkspaceMode={setWorkspaceMode}
          historySummaries={historySummaries}
          leftSidebarOpen={leftHistoryOpen}
          onOpenLeftSidebar={() => setLeftHistoryOpen(true)}
          onCloseLeftSidebar={() => setLeftHistoryOpen(false)}
          onUpdateSession={handleUpdateSession}
          onSelectHistorySession={handleSelectHistorySession}
          onNewSession={handleStartNewSessionFromHistory}
          onDeleteHistorySession={handleDeleteHistorySession}
          onFinishSession={handleFinishSession}
          onStatusNotice={setStatusNotice}
          chatThreads={chatThreads}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
          onPersistThreads={handlePersistChatThreads}
        />
      )}

      {activeSession && (
        <>
          <ScratchpadDrawer
            language={language}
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
            language={language}
            isOpen={jumpOpen}
            onClose={() => setJumpOpen(false)}
            deck={activeSession.deck}
            pacingMode={activeSession.pacingMode}
            currentRoundIndex={activeSession.currentRoundIndex}
            currentStepIndex={activeSession.currentStepIndex}
            outcomes={activeSession.outcomes}
            completedStepIds={activeSession.completedStepIds}
            onJump={(rIdx, sIdx) => {
              handleUpdateSession((prev) => ({
                ...prev,
                currentRoundIndex: rIdx,
                currentStepIndex: sIdx,
                updatedAt: Date.now(),
              }));
              setWorkspaceMode('study');
              setScreen('screen4');
            }}
          />

          <CheatSheetModal
            language={language}
            isOpen={cheatSheetOpen}
            onClose={() => setCheatSheetOpen(false)}
            session={activeSession}
          />
        </>
      )}
    </div>
  );
}
