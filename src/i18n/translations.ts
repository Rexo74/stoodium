import { AppLanguage, LearningStyle } from '../types/study';

export interface Translations {
  common: {
    back: string;
    next: string;
    cancel: string;
    close: string;
    save: string;
    clear: string;
    copy: string;
    copied: string;
    delete: string;
    rename: string;
    setup: string;
    paper: string;
    dark: string;
    apiKey: string;
    keySaved: string;
    signIn: string;
    signOut: string;
    student: string;
    teacher: string;
    returnToSession: string;
    inAppWarning: (appName: string) => string;
  };
  stepper: {
    ariaLabel: string;
    stylePace: string;
    topicNotes: string;
    studySteps: string;
    quiz: string;
    wrapUp: string;
    farLabel: string;
    midLabel: string;
    closeLabel: string;
    doneLabel: string;
  };
  auth: {
    stepTag: string;
    titleSignIn: string;
    titleSignUp: string;
    subtitle: string;
    signInTab: string;
    signUpTab: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    roleLabel: string;
    studentRoleTitle: string;
    studentRoleDesc: string;
    teacherRoleTitle: string;
    teacherRoleDesc: string;
    submitSignIn: string;
    submitSignUp: string;
    demoDivider: string;
    demoStudentBtn: string;
    demoTeacherBtn: string;
    validationMissingEmail: string;
    validationMissingName: string;
    validationMissingPassword: string;
    visualNotice: string;
  };
  screen1: {
    stepTag: string;
    title: string;
    inputPlaceholder: string;
    startBtn: string;
    savedSessionTag: (round: number, step: number, total: number) => string;
    resumePrefix: string;
    continueBtn: string;
    sampleHeader: string;
    worksOffline: string;
    openDeck: string;
    roundsLabel: string;
    stepsLabel: string;
    motivationLine: string;
    chips: Record<LearningStyle, string>;
  };
  screen2: {
    stepTag: string;
    title: string;
    orAnySubject: string;
    customSubjectPlaceholder: string;
    howLongTitle: string;
    selected: string;
    selectMode: string;
    moreSubjects: string[];
    subjects: Array<{ id: string; title: string; subtitle: string }>;
    pacing: {
      sprint: { title: string; badge: string; description: string };
      balanced: { title: string; badge: string; description: string };
      deep: { title: string; badge: string; description: string };
    };
  };
  screen3: {
    stepTag: string;
    subtitle: string;
    presetsTitle: (subject: string) => string;
    presetsDesc: string;
    presetApplied: string;
    subtopicPlaceholderPrefix: string;
    assignmentBoxTitle: string;
    assignmentBoxDesc: string;
    assignmentPlaceholder: string;
    applyAssignment: string;
    assignmentApplied: string;
    assignmentInvalid: string;
    kisiLabel: string;
    kisiPlaceholder: string;
    materiLabel: string;
    materiPlaceholder: string;
    cleanText: string;
    uploadFile: string;
    readingFile: string;
    buildingSteps: string;
    generateSteps: string;
    validationEmpty: string;
  };
  workspace: {
    jumpToStep: string;
    scratchpadCalc: string;
    exportCheatSheet: string;
    historyTitle: string;
    currentSteps: string;
    pastSessions: string;
    pass: string;
    retry: string;
    roundStepCounter: (r: number, rTotal: number, s: number, sTotal: number, title: string) => string;
    rapidRecall: (secs: number) => string;
    kisiPrefix: string;
    viewSource: string;
    sourceExternal: string;
    sourceNotes: string;
    sourceFallback: string;
    stepStyleLabel: (num: number, style: string) => string;
    switchStyle: string;
    splitStep: string;
    shorten: string;
    visualOverviewTitle: string;
    createVisual: string;
    regenerateVisual: string;
    praktekTitle: string;
    startQuizBtn: string;
    resumeQuizBtn: (current: number, total: number) => string;
    reviewStepPassedBtn: string;
    reviewNotesBtn: string;
    previousStep: string;
    nextStep: string;
    finishWrapUp: string;
  };
  quiz: {
    title: string;
    progressLabel: (current: number, total: number, percent: number) => string;
    questionHeading: (num: number, total: number) => string;
    answerToContinue: string;
    passedFirstTry: string;
    passedAfterRetry: string;
    wrongCardTitle: string;
    whyChosenWrong: string;
    whyCorrectRight: string;
    correctCardTitle: string;
    prevQuestion: string;
    nextQuestion: string;
    completeStepBtn: string;
    stepCompletedBanner: string;
  };
  tutor: {
    title: string;
    stepContext: (num: number) => string;
    historyBtn: string;
    newChatBtn: string;
    chatHistoryTitle: string;
    chatHistorySubtitle: string;
    noThreads: string;
    chatsEmptyAction: string;
    untitledChat: string;
    deleteConfirm: string;
    openInTutor: string;
    quickTriggers: {
      simpler: string;
      example: string;
      whyMissed: string;
      extraCheck: string;
    };
    readyTitle: string;
    readyDesc: (pacing: string) => string;
    you: string;
    aiTutor: string;
    expandBtn: string;
    thinking: string;
    inputPlaceholder: string;
  };
  wrapUp: {
    completeTag: string;
    subtitle: string;
    firstTryAccuracy: string;
    passedFirstTry: string;
    neededRetry: string;
    drillWeakBtn: (count: number) => string;
    exportCheatSheet: string;
    startNewTopic: string;
    checklistTitle: string;
    roundItem: (round: number, item: number) => string;
    passedFirstLabel: string;
    neededRetryLabel: (tries: number) => string;
  };
  teacher: {
    studioTag: string;
    title: string;
    subtitle: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    gradeLabel: string;
    gradePlaceholder: string;
    topicLabel: string;
    topicPlaceholder: string;
    generateBtn: string;
    generatingBtn: string;
    validationError: string;
    bahanMateriTitle: string;
    objectivesTitle: string;
    quizIdeasTitle: string;
    answerLabel: string;
    shareBlockTitle: string;
    shareBlockDesc: string;
    copyAssignmentBtn: string;
    copyCodeBtn: string;
    recentPacksTitle: string;
    openInStudentMode: string;
    quickPresetsLabel: string;
  };
  drawers: {
    scratchpadTitle: string;
    calcLabel: string;
    calcPlaceholder: string;
    previewPrefix: string;
    scratchpadNotesLabel: string;
    scratchpadPlaceholder: string;
    jumpTitle: string;
    sprintHint: string;
    stepHiddenSprint: (num: number) => string;
    cheatSheetTitle: string;
    copyText: string;
    printPdf: string;
    summarySubtitle: string;
    keyCheckPrefix: string;
    apiKeyModalTitle: string;
    apiKeyModalDesc: string;
    clearKey: string;
    saveKey: string;
  };
  motivational: {
    studyStep: string[];
    quizHalfway: string[];
    recoveredFromWrong: string[];
    stepCompleted: string[];
  };
  sessionHistory: {
    title: string;
    subtitle: string;
    toggleLabel: string;
    newSessionBtn: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    noMatches: string;
    completedBadge: string;
    inProgressBadge: string;
    stepsProgress: (done: number, total: number) => string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  en: {
    common: {
      back: 'Back',
      next: 'Next',
      cancel: 'Cancel',
      close: 'Close',
      save: 'Save',
      clear: 'Clear',
      copy: 'Copy',
      copied: 'Copied',
      delete: 'Delete',
      rename: 'Rename',
      setup: 'Setup',
      paper: 'Paper',
      dark: 'Dark',
      apiKey: 'API Key',
      keySaved: 'Key Saved',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      student: 'Student',
      teacher: 'Teacher',
      returnToSession: 'Return to Study Session',
      inAppWarning: (app) =>
        `Opened inside ${app} in-app browser. Open in Safari or Chrome so your study progress saves reliably.`,
    },
    stepper: {
      ariaLabel: 'Study process progress',
      stylePace: '1. Style & Pace',
      topicNotes: '2. Topic & Notes',
      studySteps: '3. Study Steps',
      quiz: '4. Quiz',
      wrapUp: '5. Wrap-Up',
      farLabel: 'Starting Out',
      midLabel: 'In Progress',
      closeLabel: 'Almost There',
      doneLabel: 'Complete',
    },
    auth: {
      stepTag: 'Profile · Demo Sign-In',
      titleSignIn: 'Welcome back to studium.ai',
      titleSignUp: 'Create your study profile',
      subtitle: 'Visual demo sign-in stored locally in your browser to unlock your Student or Teacher workspace.',
      signInTab: 'Sign In',
      signUpTab: 'Sign Up',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g., Alex Pratama',
      emailLabel: 'Email',
      emailPlaceholder: 'you@school.edu',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter any demo password',
      roleLabel: 'Select Workspace Role',
      studentRoleTitle: 'Student',
      studentRoleDesc: 'Adaptive step cards, 5-question quizzes & AI tutor',
      teacherRoleTitle: 'Teacher',
      teacherRoleDesc: 'Generate Bahan Materi, quiz ideas & assignment codes',
      submitSignIn: 'Unlock Workspace',
      submitSignUp: 'Create Demo Account & Unlock',
      demoDivider: 'Or jump straight in with a 1-click demo profile',
      demoStudentBtn: 'Demo Student',
      demoTeacherBtn: 'Demo Teacher',
      validationMissingEmail: 'Please enter an email address.',
      validationMissingName: 'Please enter your name.',
      validationMissingPassword: 'Please enter a password (any demo value works).',
      visualNotice: 'Local browser session only — no external account required.',
    },
    screen1: {
      stepTag: 'Step 1 of 3',
      title: 'How do you learn?',
      inputPlaceholder: 'Example: I like step-by-step diagrams with real examples',
      startBtn: 'Start',
      savedSessionTag: (round, step, total) =>
        `Saved Session · Round ${round}, Step ${step} of ${total}`,
      resumePrefix: 'Resume',
      continueBtn: 'Continue',
      sampleHeader: 'Try an Instant Sample Deck',
      worksOffline: 'Works offline',
      openDeck: 'Open Deck',
      roundsLabel: 'Rounds',
      stepsLabel: 'Steps',
      motivationLine: 'Small focused steps build lasting mastery—take it one card at a time.',
      chips: {
        'Hands-On': 'Hands-On / Practice',
        Visual: 'Visual / Diagram',
        Analogy: 'Analogy / Story',
        'Exam Drill': 'Exam Drill / Practice Qs',
      },
    },
    screen2: {
      stepTag: 'Step 2 of 3',
      title: 'What will you learn?',
      orAnySubject: 'Or any subject:',
      customSubjectPlaceholder: 'e.g., Linear Algebra, Python, Constitutional Law, Medicine',
      howLongTitle: 'How long?',
      selected: 'Selected',
      selectMode: 'Select mode',
      moreSubjects: ['Coding / CS', 'History', 'Accounting', 'Art & Design', 'General'],
      subjects: [
        { id: 'IPA', title: 'Science (IPA)', subtitle: 'Biology, Physics, Chemistry' },
        { id: 'IPS', title: 'Social (IPS)', subtitle: 'Economics, History, Geography' },
        { id: 'Bahasa', title: 'Languages', subtitle: 'Indonesian, English, Literature' },
        { id: 'Matematika', title: 'Mathematics', subtitle: 'Algebra, Calculus, Geometry' },
      ],
      pacing: {
        sprint: {
          title: '10–15 min · Sprint',
          badge: 'Focus / ADHD',
          description:
            '1 idea per card (max 50 words), hides upcoming steps, and triggers a 30s recall check every 3 steps.',
        },
        balanced: {
          title: '25 min · Balanced',
          badge: 'Standard Session',
          description:
            'Core concept with bolded key terms and formulas, visual diagram, and 5-question comprehension quiz.',
        },
        deep: {
          title: '45+ min · Deep Dive',
          badge: 'Exam Mastery',
          description:
            'Full derivations, edge cases, multi-variable nuances, and high-frequency exam traps.',
        },
      },
    },
    screen3: {
      stepTag: 'Step 3 of 3',
      subtitle: 'Add your topic, exam grid (kisi-kisi), study notes, or pick a ready-made subject prompt below.',
      presetsTitle: (subject) => `Pre-Made Prompts · ${subject}`,
      presetsDesc: 'Click any ready-made prompt to auto-fill topic, syllabus targets, and core notes.',
      presetApplied: 'Loaded',
      subtopicPlaceholderPrefix: 'Example:',
      assignmentBoxTitle: 'Have a Teacher Assignment or Shareable Code?',
      assignmentBoxDesc: 'Paste the share code (STUDIUM-ASN:...) or assignment text to auto-fill below.',
      assignmentPlaceholder: 'Paste STUDIUM-ASN:... code or teacher assignment text here...',
      applyAssignment: 'Load Assignment',
      assignmentApplied: 'Assignment loaded into Topic & Notes below.',
      assignmentInvalid: 'Loaded as study notes (no structured code detected).',
      kisiLabel: 'What Will Be Tested (Kisi-Kisi / Syllabus)',
      kisiPlaceholder: 'Optional: Paste syllabus items or learning outcomes...',
      materiLabel: 'Your Notes (Materi / Slides)',
      materiPlaceholder:
        'Paste raw lecture notes or PDF slides here (or leave blank to generate core material directly from your topic & kisi-kisi)...',
      cleanText: 'Clean Text',
      uploadFile: 'Upload Image / PDF',
      readingFile: 'Reading File...',
      buildingSteps: 'Building Step Grid...',
      generateSteps: 'Generate Study Steps',
      validationEmpty: 'Enter a subtopic, kisi-kisi, or study notes to continue.',
    },
    workspace: {
      jumpToStep: 'Jump to Step',
      scratchpadCalc: 'Scratchpad & Calc',
      exportCheatSheet: 'Export Cheat Sheet',
      historyTitle: 'Study Steps',
      currentSteps: 'Current Steps',
      pastSessions: 'Past Sessions',
      pass: 'Pass',
      retry: 'Retry',
      roundStepCounter: (r, rTotal, s, sTotal, title) =>
        `Round ${r} of ${rTotal} · Step ${s} of ${sTotal} · ${title}`,
      rapidRecall: (secs) => `Rapid Recall: ${secs}s`,
      kisiPrefix: 'Target: ',
      viewSource: 'View Source',
      sourceExternal: 'Source: General Subject Knowledge (not found in your uploaded notes)',
      sourceNotes: 'Source: From Your Notes (Materi)',
      sourceFallback: 'Generated directly from syllabus learning outcomes for this topic.',
      stepStyleLabel: (num, style) => `Step ${num} · ${style} Style`,
      switchStyle: 'Switch Style',
      splitStep: 'Split Step',
      shorten: 'Shorten',
      visualOverviewTitle: 'Visual Mental Model',
      createVisual: 'Create Visual',
      regenerateVisual: 'Regenerate Visual',
      praktekTitle: 'Practice Action',
      startQuizBtn: 'Start 5-Question Quiz',
      resumeQuizBtn: (current, total) => `Continue Quiz (${current}/${total})`,
      reviewStepPassedBtn: 'View Completed Quiz (5/5)',
      reviewNotesBtn: 'Review Step Notes',
      previousStep: 'Previous Step',
      nextStep: 'Next Step',
      finishWrapUp: 'Finish & Wrap Up',
    },
    quiz: {
      title: 'Step Mastery Quiz',
      progressLabel: (current, total, percent) =>
        `Question ${current} of ${total} — ${percent}% Complete`,
      questionHeading: (num, total) => `Question ${num} of ${total}`,
      answerToContinue: 'Answer correctly to advance',
      passedFirstTry: 'Correct · First Try',
      passedAfterRetry: 'Correct · After Review',
      wrongCardTitle: 'Not quite — Here is why',
      whyChosenWrong: 'Why your choice is incorrect:',
      whyCorrectRight: 'Why the right answer works:',
      correctCardTitle: 'Concept Locked In',
      prevQuestion: 'Previous Question',
      nextQuestion: 'Next Question',
      completeStepBtn: 'Complete Step & Continue',
      stepCompletedBanner: 'All 5 quiz questions mastered! Advance to the next step.',
    },
    tutor: {
      title: 'AI Tutor',
      stepContext: (num) => `Step ${num} Context`,
      historyBtn: 'Chat History',
      newChatBtn: 'New Chat',
      chatHistoryTitle: 'Study Chat History',
      chatHistorySubtitle: 'Saved AI Tutor Threads',
      noThreads: 'No saved conversations yet.',
      chatsEmptyAction: 'Start your first AI Tutor chat below or click + New Chat.',
      untitledChat: 'New Study Chat',
      deleteConfirm: 'Delete',
      openInTutor: 'Open thread',
      quickTriggers: {
        simpler: 'Explain Simpler',
        example: 'Real-World Example',
        whyMissed: 'Why Did I Miss That?',
        extraCheck: '1-Question Check',
      },
      readyTitle: 'Context-aware tutor ready',
      readyDesc: (pacing) =>
        `Sees your current step, learning target, ${pacing} pacing, and any missed quiz option.`,
      you: 'You',
      aiTutor: 'AI Tutor',
      expandBtn: 'Expand explanation',
      thinking: 'Thinking...',
      inputPlaceholder: 'Ask about this step...',
    },
    wrapUp: {
      completeTag: 'Session Complete',
      subtitle: 'Review your syllabus mastery below and drill any weak steps before closing.',
      firstTryAccuracy: 'First-Try Accuracy',
      passedFirstTry: 'Passed First Try',
      neededRetry: 'Needed Retry',
      drillWeakBtn: (count) => `Drill Weak Steps Only (${count})`,
      exportCheatSheet: 'Export Cheat Sheet',
      startNewTopic: 'Start New Topic',
      checklistTitle: 'Syllabus Mastery Checklist',
      roundItem: (round, item) => `Round ${round} · Item ${item}`,
      passedFirstLabel: 'Passed First Try',
      neededRetryLabel: (tries) => `Needed Retry (${tries} tries)`,
    },
    teacher: {
      studioTag: 'Teacher Studio',
      title: 'Create Teaching Material & Assignments',
      subtitle:
        'Generate structured teaching notes (Bahan Materi), quiz ideas, and a shareable assignment block for your students.',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'e.g., Biology, Economics, Mathematics',
      gradeLabel: 'Grade Level',
      gradePlaceholder: 'e.g., Grade 10 SMA / University Intro',
      topicLabel: 'Topic & Syllabus (Kisi-Kisi)',
      topicPlaceholder: 'e.g., Cell structure, prokaryotic vs eukaryotic cells, and viral replication cycles...',
      generateBtn: 'Generate Bahan Materi & Assignment',
      generatingBtn: 'Generating Teaching Pack...',
      validationError: 'Please enter both a subject and topic/syllabus.',
      bahanMateriTitle: 'Teaching Handout (Bahan Materi)',
      objectivesTitle: 'Learning Objectives',
      quizIdeasTitle: 'Quiz Ideas & Answer Keys',
      answerLabel: 'Correct Answer:',
      shareBlockTitle: 'Shareable Student Assignment',
      shareBlockDesc:
        'Copy the assignment text or shareable code so students can paste it straight into their Self-Learn Workspace.',
      copyAssignmentBtn: 'Copy Assignment Text',
      copyCodeBtn: 'Copy Shareable Code',
      recentPacksTitle: 'Recent Teacher Packs',
      openInStudentMode: 'Preview in Student Mode',
      quickPresetsLabel: 'Quick Pre-Made Topics (1-Click Fill)',
    },
    drawers: {
      scratchpadTitle: 'Scratchpad & Calculator',
      calcLabel: 'Math Evaluator (+ - * / ^ sqrt sin cos log ln pi)',
      calcPlaceholder: 'e.g., (50 * 0.8) / 2',
      previewPrefix: 'Preview:',
      scratchpadNotesLabel: 'Study Scratchpad (auto-saved)',
      scratchpadPlaceholder: 'Jot down formulas, derivations, or quick recall notes here...',
      jumpTitle: 'Jump to Step',
      sprintHint:
        'Sprint mode hides upcoming steps until unlocked so you can focus on one card at a time.',
      stepHiddenSprint: (num) => `Step ${num} · Hidden in Sprint`,
      cheatSheetTitle: '1-Page Cheat Sheet',
      copyText: 'Copy Text',
      printPdf: 'Print / PDF',
      summarySubtitle: 'studium.ai Summary',
      keyCheckPrefix: 'Key Check: ',
      apiKeyModalTitle: 'Your Gemini API Key',
      apiKeyModalDesc:
        "Enter your own Google AI Studio API key so AI requests use your own quota. It stays in this browser's localStorage.",
      clearKey: 'Clear Key',
      saveKey: 'Save Key',
    },
    motivational: {
      studyStep: [
        'One clear step at a time — take 30 seconds to picture the core idea before quizzing.',
        'Consistent small sessions beat late-night cramming every single time.',
        'Great focus! Notice how each concept connects directly to your exam target.',
        'You are building real recall right now — read actively and test yourself.',
      ],
      quizHalfway: [
        'Halfway through this quiz — steady pace, keep going!',
        'Question 3 checkpoint: you are locking in the core idea.',
        'Great momentum — two more questions to master this step.',
      ],
      recoveredFromWrong: [
        'Nice recovery! Fixing a misconception is where real learning happens.',
        'You caught the trap and corrected it — that sticks long-term.',
        'Strong bounce-back! Reviewing mistakes builds exam confidence.',
      ],
      stepCompleted: [
        'Step mastered! Every completed check sharpens your recall.',
        'Solid finish on all 5 questions — ready for the next concept.',
        'Clean sweep! Keep this rhythm going into the next step.',
      ],
    },
    sessionHistory: {
      title: 'Subject History',
      subtitle: 'Saved Study Sessions',
      toggleLabel: 'Toggle subject & session history',
      newSessionBtn: 'New Session',
      searchPlaceholder: 'Search subjects or sessions...',
      emptyTitle: 'No study sessions yet',
      emptyDesc: 'Start a topic or open a sample deck — your sessions grouped by subject will appear here.',
      noMatches: 'No matching sessions.',
      completedBadge: 'Done',
      inProgressBadge: 'Active',
      stepsProgress: (done, total) => `${done}/${total} steps`,
    },
  },
  id: {
    common: {
      back: 'Kembali',
      next: 'Lanjut',
      cancel: 'Batal',
      close: 'Tutup',
      save: 'Simpan',
      clear: 'Hapus',
      copy: 'Salin',
      copied: 'Tersalin',
      delete: 'Hapus',
      rename: 'Ubah Nama',
      setup: 'Pengaturan',
      paper: 'Kertas',
      dark: 'Gelap',
      apiKey: 'Kunci API',
      keySaved: 'Kunci Tersimpan',
      signIn: 'Masuk',
      signOut: 'Keluar',
      student: 'Siswa',
      teacher: 'Guru',
      returnToSession: 'Kembali ke Sesi Belajar',
      inAppWarning: (app) =>
        `Dibuka di browser dalam aplikasi ${app}. Buka di Safari atau Chrome agar progres belajar tersimpan dengan aman.`,
    },
    stepper: {
      ariaLabel: 'Alur proses belajar',
      stylePace: '1. Gaya & Tempo',
      topicNotes: '2. Topik & Materi',
      studySteps: '3. Langkah Materi',
      quiz: '4. Kuis',
      wrapUp: '5. Ringkasan',
      farLabel: 'Baru Mulai',
      midLabel: 'Berlangsung',
      closeLabel: 'Hampir Selesai',
      doneLabel: 'Selesai',
    },
    auth: {
      stepTag: 'Profil · Masuk Demo',
      titleSignIn: 'Selamat datang kembali di studium.ai',
      titleSignUp: 'Buat profil belajar Anda',
      subtitle:
        'Masuk demo visual yang disimpan lokal di browser untuk membuka ruang kerja Siswa atau Guru.',
      signInTab: 'Masuk',
      signUpTab: 'Daftar',
      nameLabel: 'Nama Lengkap',
      namePlaceholder: 'contoh: Raka Pratama',
      emailLabel: 'Email',
      emailPlaceholder: 'nama@sekolah.sch.id',
      passwordLabel: 'Kata Sandi',
      passwordPlaceholder: 'Masukkan kata sandi demo apa saja',
      roleLabel: 'Pilih Peran Ruang Kerja',
      studentRoleTitle: 'Siswa',
      studentRoleDesc: 'Kartu belajar adaptif, kuis 5 soal & tutor AI',
      teacherRoleTitle: 'Guru',
      teacherRoleDesc: 'Buat Bahan Materi, ide kuis & kode tugas',
      submitSignIn: 'Buka Ruang Kerja',
      submitSignUp: 'Buat Akun Demo & Masuk',
      demoDivider: 'Atau langsung coba dengan profil demo sekali klik',
      demoStudentBtn: 'Demo Siswa',
      demoTeacherBtn: 'Demo Guru',
      validationMissingEmail: 'Mohon masukkan alamat email.',
      validationMissingName: 'Mohon masukkan nama Anda.',
      validationMissingPassword: 'Mohon masukkan kata sandi (nilai demo apa saja berlaku).',
      visualNotice: 'Hanya sesi browser lokal — tidak perlu akun eksternal.',
    },
    screen1: {
      stepTag: 'Langkah 1 dari 3',
      title: 'Bagaimana cara belajarmu?',
      inputPlaceholder: 'Contoh: Saya suka diagram bertahap dengan contoh nyata',
      startBtn: 'Mulai',
      savedSessionTag: (round, step, total) =>
        `Sesi Tersimpan · Babak ${round}, Langkah ${step} dari ${total}`,
      resumePrefix: 'Lanjutkan',
      continueBtn: 'Lanjutkan',
      sampleHeader: 'Coba Dek Contoh Instan',
      worksOffline: 'Bisa offline',
      openDeck: 'Buka Dek',
      roundsLabel: 'Babak',
      stepsLabel: 'Langkah',
      motivationLine: 'Langkah kecil yang terfokus membangun pemahaman jangka panjang — pelajari satu kartu per waktu.',
      chips: {
        'Hands-On': 'Praktek Langsung',
        Visual: 'Visual / Diagram',
        Analogy: 'Analogi / Cerita',
        'Exam Drill': 'Latihan Soal Ujian',
      },
    },
    screen2: {
      stepTag: 'Langkah 2 dari 3',
      title: 'Apa yang ingin dipelajari?',
      orAnySubject: 'Atau mata pelajaran lain:',
      customSubjectPlaceholder: 'contoh: Aljabar Linear, Python, Hukum Tata Negara, Kedokteran',
      howLongTitle: 'Berapa lama?',
      selected: 'Dipilih',
      selectMode: 'Pilih mode',
      moreSubjects: ['Coding / TI', 'Sejarah', 'Akuntansi', 'Seni & Desain', 'Umum'],
      subjects: [
        { id: 'IPA', title: 'IPA', subtitle: 'Biologi, Fisika, Kimia' },
        { id: 'IPS', title: 'IPS', subtitle: 'Ekonomi, Sejarah, Geografi' },
        { id: 'Bahasa', title: 'Bahasa', subtitle: 'Indonesia, Inggris, Sastra' },
        { id: 'Matematika', title: 'Matematika', subtitle: 'Aljabar, Kalkulus, Geometri' },
      ],
      pacing: {
        sprint: {
          title: '10–15 mnt · Sprint',
          badge: 'Fokus / ADHD',
          description:
            '1 ide per kartu (maks 50 kata), menyembunyikan langkah berikutnya, dan cek ingat 30 detik tiap 3 langkah.',
        },
        balanced: {
          title: '25 mnt · Seimbang',
          badge: 'Sesi Standar',
          description:
            'Konsep inti dengan istilah penting & rumus, diagram visual, dan kuis pemahaman 5 soal.',
        },
        deep: {
          title: '45+ mnt · Mendalam',
          badge: 'Penguasaan Ujian',
          description:
            'Penurunan rumus lengkap, kasus khusus, variasi variabel, dan jebakan soal ujian.',
        },
      },
    },
    screen3: {
      stepTag: 'Langkah 3 dari 3',
      subtitle: 'Masukkan topik, kisi-kisi, catatan materi, atau pilih prompt siap pakai sesuai mata pelajaran.',
      presetsTitle: (subject) => `Prompt Siap Pakai · ${subject}`,
      presetsDesc: 'Klik salah satu topik di bawah untuk mengisi topik, kisi-kisi, dan materi dasar secara otomatis.',
      presetApplied: 'Terisi',
      subtopicPlaceholderPrefix: 'Contoh:',
      assignmentBoxTitle: 'Punya Tugas atau Kode Bagikan dari Guru?',
      assignmentBoxDesc: 'Tempel kode tugas (STUDIUM-ASN:...) atau teks tugas untuk mengisi otomatis.',
      assignmentPlaceholder: 'Tempel kode STUDIUM-ASN:... atau teks tugas guru di sini...',
      applyAssignment: 'Muat Tugas',
      assignmentApplied: 'Tugas berhasil dimuat ke Topik & Materi di bawah.',
      assignmentInvalid: 'Dimuat sebagai catatan materi (kode terstruktur tidak terdeteksi).',
      kisiLabel: 'Apa yang Diujikan (Kisi-Kisi / Silabus)',
      kisiPlaceholder: 'Opsional: Tempel poin kisi-kisi atau capaian pembelajaran...',
      materiLabel: 'Catatan Anda (Materi / Slide)',
      materiPlaceholder:
        'Tempel catatan kuliah atau teks slide PDF di sini (atau kosongkan untuk membuat materi inti langsung dari topik & kisi-kisi)...',
      cleanText: 'Rapikan Teks',
      uploadFile: 'Unggah Gambar / PDF',
      readingFile: 'Membaca Berkas...',
      buildingSteps: 'Menyusun Langkah Belajar...',
      generateSteps: 'Buat Langkah Belajar',
      validationEmpty: 'Masukkan subtopik, kisi-kisi, atau catatan materi untuk melanjutkan.',
    },
    workspace: {
      jumpToStep: 'Lompat ke Langkah',
      scratchpadCalc: 'Coretan & Kalkulator',
      exportCheatSheet: 'Ekspor Ringkasan',
      historyTitle: 'Daftar Langkah',
      currentSteps: 'Langkah Saat Ini',
      pastSessions: 'Sesi Sebelumnya',
      pass: 'Lulus',
      retry: 'Ulang',
      roundStepCounter: (r, rTotal, s, sTotal, title) =>
        `Babak ${r} dari ${rTotal} · Langkah ${s} dari ${sTotal} · ${title}`,
      rapidRecall: (secs) => `Ingat Cepat: ${secs}d`,
      kisiPrefix: 'Target: ',
      viewSource: 'Lihat Sumber',
      sourceExternal: 'Sumber: Pengetahuan Umum Mata Pelajaran (tidak ada di catatan Anda)',
      sourceNotes: 'Sumber: Dari Catatan Anda (Materi)',
      sourceFallback: 'Dibuat langsung dari capaian kisi-kisi untuk topik ini.',
      stepStyleLabel: (num, style) => `Langkah ${num} · Gaya ${style}`,
      switchStyle: 'Ganti Gaya',
      splitStep: 'Pecah Langkah',
      shorten: 'Ringkas',
      visualOverviewTitle: 'Gambaran Materi (Model Visual)',
      createVisual: 'Buat Visual',
      regenerateVisual: 'Buat Ulang Visual',
      praktekTitle: 'Aksi Praktek',
      startQuizBtn: 'Mulai Kuis 5 Soal',
      resumeQuizBtn: (current, total) => `Lanjutkan Kuis (${current}/${total})`,
      reviewStepPassedBtn: 'Lihat Kuis Selesai (5/5)',
      reviewNotesBtn: 'Tinjau Ulang Materi',
      previousStep: 'Langkah Sebelumnya',
      nextStep: 'Langkah Berikutnya',
      finishWrapUp: 'Selesai & Ringkasan',
    },
    quiz: {
      title: 'Kuis Penguasaan Langkah',
      progressLabel: (current, total, percent) =>
        `Pertanyaan ${current} dari ${total} — ${percent}% Selesai`,
      questionHeading: (num, total) => `Pertanyaan ${num} dari ${total}`,
      answerToContinue: 'Jawab dengan benar untuk lanjut',
      passedFirstTry: 'Benar · Percobaan Pertama',
      passedAfterRetry: 'Benar · Setelah Tinjau',
      wrongCardTitle: 'Belum tepat — Ini penjelasannya',
      whyChosenWrong: 'Mengapa pilihan Anda kurang tepat:',
      whyCorrectRight: 'Mengapa jawaban yang benar berlaku:',
      correctCardTitle: 'Konsep Terkunci',
      prevQuestion: 'Soal Sebelumnya',
      nextQuestion: 'Soal Berikutnya',
      completeStepBtn: 'Selesaikan Langkah & Lanjut',
      stepCompletedBanner: 'Semua 5 soal kuis dikuasai! Silakan lanjut ke langkah berikutnya.',
    },
    tutor: {
      title: 'Tutor AI',
      stepContext: (num) => `Konteks Langkah ${num}`,
      historyBtn: 'Riwayat Chat',
      newChatBtn: 'Chat Baru',
      chatHistoryTitle: 'Riwayat Chat Belajar',
      chatHistorySubtitle: 'Percakapan Tutor AI Tersimpan',
      noThreads: 'Belum ada percakapan tersimpan.',
      chatsEmptyAction: 'Mulai tanya Tutor AI di bawah atau klik + Chat Baru.',
      untitledChat: 'Chat Belajar Baru',
      deleteConfirm: 'Hapus',
      openInTutor: 'Buka percakapan',
      quickTriggers: {
        simpler: 'Jelaskan Lebih Simpel',
        example: 'Contoh Dunia Nyata',
        whyMissed: 'Kenapa Salah Pilih?',
        extraCheck: '1 Soal Tambahan',
      },
      readyTitle: 'Tutor kontekstual siap membantu',
      readyDesc: (pacing) =>
        `Memahami langkah aktif, target kisi-kisi, tempo ${pacing}, dan pilihan kuis yang keliru.`,
      you: 'Anda',
      aiTutor: 'Tutor AI',
      expandBtn: 'Perluas penjelasan',
      thinking: 'Sedang berpikir...',
      inputPlaceholder: 'Tanya tentang langkah ini...',
    },
    wrapUp: {
      completeTag: 'Sesi Selesai',
      subtitle: 'Tinjau penguasaan kisi-kisi di bawah ini dan latih ulang langkah yang masih lemah.',
      firstTryAccuracy: 'Akurasi Percobaan Pertama',
      passedFirstTry: 'Lulus Sekali Coba',
      neededRetry: 'Perlu Mengulang',
      drillWeakBtn: (count) => `Latih Langkah Lemah Saja (${count})`,
      exportCheatSheet: 'Ekspor Ringkasan',
      startNewTopic: 'Mulai Topik Baru',
      checklistTitle: 'Daftar Penguasaan Kisi-Kisi',
      roundItem: (round, item) => `Babak ${round} · Poin ${item}`,
      passedFirstLabel: 'Lulus Sekali Coba',
      neededRetryLabel: (tries) => `Perlu Ulang (${tries}x coba)`,
    },
    teacher: {
      studioTag: 'Studio Guru',
      title: 'Buat Bahan Materi & Tugas Siswa',
      subtitle:
        'Buat bahan ajar terstruktur (Bahan Materi), ide kuis beserta kunci jawaban, dan blok tugas siap bagikan untuk siswa.',
      subjectLabel: 'Mata Pelajaran',
      subjectPlaceholder: 'contoh: Biologi, Ekonomi, Matematika',
      gradeLabel: 'Jenjang / Kelas',
      gradePlaceholder: 'contoh: Kelas 10 SMA / Pengantar Kuliah',
      topicLabel: 'Topik & Kisi-Kisi',
      topicPlaceholder: 'contoh: Struktur sel prokariotik vs eukariotik serta siklus replikasi virus...',
      generateBtn: 'Buat Bahan Materi & Tugas',
      generatingBtn: 'Menyusun Paket Mengajar...',
      validationError: 'Mohon isi mata pelajaran dan topik/kisi-kisi.',
      bahanMateriTitle: 'Bahan Materi Mengajar',
      objectivesTitle: 'Tujuan Pembelajaran',
      quizIdeasTitle: 'Ide Kuis & Kunci Jawaban',
      answerLabel: 'Jawaban Benar:',
      shareBlockTitle: 'Blok Tugas Siap Bagikan',
      shareBlockDesc:
        'Salin teks tugas atau kode bagikan agar siswa dapat menempelkannya langsung ke ruang belajar mandiri.',
      copyAssignmentBtn: 'Salin Teks Tugas',
      copyCodeBtn: 'Salin Kode Tugas',
      recentPacksTitle: 'Paket Guru Terbaru',
      openInStudentMode: 'Pratinjau di Mode Siswa',
      quickPresetsLabel: 'Topik Cepat Siap Pakai (Isi 1 Klik)',
    },
    drawers: {
      scratchpadTitle: 'Coretan & Kalkulator',
      calcLabel: 'Kalkulator Matematika (+ - * / ^ sqrt sin cos log ln pi)',
      calcPlaceholder: 'contoh: (50 * 0.8) / 2',
      previewPrefix: 'Hasil:',
      scratchpadNotesLabel: 'Catatan Coretan (tersimpan otomatis)',
      scratchpadPlaceholder: 'Tulis rumus, penurunan, atau catatan cepat di sini...',
      jumpTitle: 'Lompat ke Langkah',
      sprintHint:
        'Mode Sprint menyembunyikan langkah berikutnya sampai terbuka agar Anda fokus satu kartu.',
      stepHiddenSprint: (num) => `Langkah ${num} · Tersembunyi di Sprint`,
      cheatSheetTitle: 'Ringkasan 1 Halaman',
      copyText: 'Salin Teks',
      printPdf: 'Cetak / PDF',
      summarySubtitle: 'Ringkasan studium.ai',
      keyCheckPrefix: 'Kunci Cek: ',
      apiKeyModalTitle: 'Kunci API Gemini Anda',
      apiKeyModalDesc:
        'Masukkan kunci Google AI Studio Anda sendiri agar permintaan AI memakai kuota Anda. Disimpan di localStorage browser ini.',
      clearKey: 'Hapus Kunci',
      saveKey: 'Simpan Kunci',
    },
    motivational: {
      studyStep: [
        'Satu langkah jelas per waktu — pahami konsep intinya sebelum masuk ke kuis.',
        'Belajar singkat secara rutin jauh lebih efektif daripada sistem kebut semalam.',
        'Fokus bagus! Perhatikan bagaimana setiap konsep terhubung langsung ke kisi-kisi.',
        'Anda sedang melatih daya ingat aktif — baca perlahan lalu uji diri Anda.',
      ],
      quizHalfway: [
        'Sudah setengah jalan di kuis ini — pertahankan fokusnya!',
        'Pos pemeriksaan Soal 3: konsep inti mulai terkunci.',
        'Momentum bagus — tinggal dua soal lagi untuk menguasai langkah ini.',
      ],
      recoveredFromWrong: [
        'Pemulihan yang bagus! Memperbaiki miskonsepsi membuat ingatan jauh lebih kuat.',
        'Anda berhasil mengenali jebakan soalnya — pemahaman ini akan bertahan lama.',
        'Mantap! Belajar dari pilihan keliru membangun ketelitian saat ujian.',
      ],
      stepCompleted: [
        'Langkah dikuasai! Setiap soal yang diselesaikan mempertajam daya ingat Anda.',
        'Tuntas 5/5 soal — siap melangkah ke konsep berikutnya.',
        'Luar biasa! Jaga ritme belajar ini ke langkah selanjutnya.',
      ],
    },
    sessionHistory: {
      title: 'Riwayat Mapel',
      subtitle: 'Sesi Belajar Tersimpan',
      toggleLabel: 'Buka atau tutup riwayat sesi & mapel',
      newSessionBtn: 'Sesi Baru',
      searchPlaceholder: 'Cari mapel atau sesi belajar...',
      emptyTitle: 'Belum ada sesi belajar',
      emptyDesc: 'Mulai topik atau buka dek contoh — sesi belajar per mata pelajaran akan tersimpan di sini.',
      noMatches: 'Tidak ada sesi yang cocok.',
      completedBadge: 'Selesai',
      inProgressBadge: 'Berlangsung',
      stepsProgress: (done, total) => `${done}/${total} langkah`,
    },
  },
  zh: {
    common: {
      back: '返回',
      next: '下一步',
      cancel: '取消',
      close: '关闭',
      save: '保存',
      clear: '清除',
      copy: '复制',
      copied: '已复制',
      delete: '删除',
      rename: '重命名',
      setup: '设置',
      paper: '浅色',
      dark: '深色',
      apiKey: 'API 密钥',
      keySaved: '密钥已保存',
      signIn: '登录',
      signOut: '退出登录',
      student: '学生',
      teacher: '教师',
      returnToSession: '返回学习工作区',
      inAppWarning: (app) =>
        `当前在 ${app} 内置浏览器中打开。建议在 Safari 或 Chrome 中打开以确保学习进度可靠保存。`,
    },
    stepper: {
      ariaLabel: '学习流程进度',
      stylePace: '1. 风格与节奏',
      topicNotes: '2. 主题与笔记',
      studySteps: '3. 学习步骤',
      quiz: '4. 测验',
      wrapUp: '5. 总结',
      farLabel: '刚刚起步',
      midLabel: '学习中',
      closeLabel: '即将完成',
      doneLabel: '已完成',
    },
    auth: {
      stepTag: '个人档案 · 演示登录',
      titleSignIn: '欢迎回到 studium.ai',
      titleSignUp: '创建您的学习档案',
      subtitle: '本地浏览器模拟登录，用于解锁学生自主学习或教师备课工作区。',
      signInTab: '登录',
      signUpTab: '注册',
      nameLabel: '姓名',
      namePlaceholder: '例如：陈明',
      emailLabel: '邮箱',
      emailPlaceholder: 'name@school.edu',
      passwordLabel: '密码',
      passwordPlaceholder: '输入任意演示密码',
      roleLabel: '选择工作区角色',
      studentRoleTitle: '学生',
      studentRoleDesc: '分步学习卡片、5题随堂测验与 AI 导师',
      teacherRoleTitle: '教师',
      teacherRoleDesc: '生成教学讲义 (Bahan Materi)、题库思路与分享码',
      submitSignIn: '解锁工作区',
      submitSignUp: '创建演示账号并解锁',
      demoDivider: '或使用一键演示账号直接进入',
      demoStudentBtn: '演示学生',
      demoTeacherBtn: '演示教师',
      validationMissingEmail: '请输入邮箱地址。',
      validationMissingName: '请输入您的姓名。',
      validationMissingPassword: '请输入密码（任意演示字符即可）。',
      visualNotice: '仅保存在当前浏览器本地，无需真实外部服务器账号。',
    },
    screen1: {
      stepTag: '第 1 步（共 3 步）',
      title: '您喜欢如何学习？',
      inputPlaceholder: '例如：我喜欢带真实案例的分步图解',
      startBtn: '开始',
      savedSessionTag: (round, step, total) =>
        `已保存进度 · 第 ${round} 轮，第 ${step}/${total} 步`,
      resumePrefix: '继续学习',
      continueBtn: '继续',
      sampleHeader: '体验内置示例卡片组',
      worksOffline: '支持离线',
      openDeck: '打开卡片组',
      roundsLabel: '轮',
      stepsLabel: '步',
      motivationLine: '一次专注一张卡片，稳扎稳打建立长期记忆。',
      chips: {
        'Hands-On': '动手实践',
        Visual: '图表视觉',
        Analogy: '类比故事',
        'Exam Drill': '考题精练',
      },
    },
    screen2: {
      stepTag: '第 2 步（共 3 步）',
      title: '今天要学什么？',
      orAnySubject: '或输入任意学科：',
      customSubjectPlaceholder: '例如：线性代数、Python、宪法学、医学基础',
      howLongTitle: '学习时长与节奏？',
      selected: '已选择',
      selectMode: '选择模式',
      moreSubjects: ['编程 / 计算机', '历史', '会计', '艺术设计', '通识'],
      subjects: [
        { id: 'IPA', title: '理科 (IPA)', subtitle: '生物、物理、化学' },
        { id: 'IPS', title: '文社 (IPS)', subtitle: '经济、历史、地理' },
        { id: 'Bahasa', title: '语言文学', subtitle: '语文、英语、阅读写作' },
        { id: 'Matematika', title: '数学', subtitle: '代数、微积分、几何' },
      ],
      pacing: {
        sprint: {
          title: '10–15 分钟 · 冲刺',
          badge: '专注 / 防走神',
          description: '每张卡片仅 1 个核心概念（不超过 50 词），隐藏后续步骤，每 3 步触发 30 秒快速回忆。',
        },
        balanced: {
          title: '25 分钟 · 均衡',
          badge: '标准学习',
          description: '包含加粗关键词与公式的核心讲解、概念图解以及每步 5 题理解测验。',
        },
        deep: {
          title: '45+ 分钟 · 深度',
          badge: '考前精研',
          description: '涵盖完整推导、边界条件、多变量细节以及高频考试陷阱分析。',
        },
      },
    },
    screen3: {
      stepTag: '第 3 步（共 3 步）',
      subtitle: '输入主题、考纲要点、学习笔记，或直接选用下方按学科预置的主题模板。',
      presetsTitle: (subject) => `学科预置主题 · ${subject}`,
      presetsDesc: '点击下方任意预置模板，自动填充主题、考纲要点与核心笔记。',
      presetApplied: '已填入',
      subtopicPlaceholderPrefix: '示例：',
      assignmentBoxTitle: '收到教师布置的任务或分享码？',
      assignmentBoxDesc: '粘贴分享码 (STUDIUM-ASN:...) 或作业文本即可自动填充下方内容。',
      assignmentPlaceholder: '在此粘贴 STUDIUM-ASN:... 分享码或教师作业文本...',
      applyAssignment: '导入任务',
      assignmentApplied: '已自动导入到下方的主题与笔记中。',
      assignmentInvalid: '已作为学习笔记导入（未检测到结构化分享码）。',
      kisiLabel: '考核要点（考纲 / Kisi-Kisi）',
      kisiPlaceholder: '可选：粘贴考试大纲或学习目标要点...',
      materiLabel: '您的笔记（教材 / PPT 内容）',
      materiPlaceholder: '在此粘贴课堂笔记或 PDF 文本（留空则直接根据主题与考纲生成核心内容）...',
      cleanText: '整理文本',
      uploadFile: '上传图片 / PDF',
      readingFile: '正在识别文件...',
      buildingSteps: '正在生成学习步骤...',
      generateSteps: '生成学习步骤',
      validationEmpty: '请至少输入子主题、考纲要点或学习笔记。',
    },
    workspace: {
      jumpToStep: '跳转步骤',
      scratchpadCalc: '草稿本与计算器',
      exportCheatSheet: '导出速记单',
      historyTitle: '步骤列表',
      currentSteps: '当前步骤',
      pastSessions: '历史学习记录',
      pass: '通过',
      retry: '重做',
      roundStepCounter: (r, rTotal, s, sTotal, title) =>
        `第 ${r}/${rTotal} 轮 · 第 ${s}/${sTotal} 步 · ${title}`,
      rapidRecall: (secs) => `快速回忆：${secs}秒`,
      kisiPrefix: '目标：',
      viewSource: '查看来源',
      sourceExternal: '来源：学科通用知识（未在上传笔记中找到）',
      sourceNotes: '来源：您的笔记 (Materi)',
      sourceFallback: '根据本主题的考纲学习目标直接生成。',
      stepStyleLabel: (num, style) => `第 ${num} 步 · ${style}`,
      switchStyle: '切换风格',
      splitStep: '拆分步骤',
      shorten: '精简内容',
      visualOverviewTitle: '知识结构图览',
      createVisual: '生成图示',
      regenerateVisual: '重新生成图示',
      praktekTitle: '实践练习',
      startQuizBtn: '开始 5 题测验',
      resumeQuizBtn: (current, total) => `继续测验 (${current}/${total})`,
      reviewStepPassedBtn: '查看已完成测验 (5/5)',
      reviewNotesBtn: '复习本步笔记',
      previousStep: '上一步',
      nextStep: '下一步',
      finishWrapUp: '完成并查看总结',
    },
    quiz: {
      title: '本步掌握度测验',
      progressLabel: (current, total, percent) =>
        `第 ${current} 题 / 共 ${total} 题 — 已完成 ${percent}%`,
      questionHeading: (num, total) => `第 ${num} 题（共 ${total} 题）`,
      answerToContinue: '答对后即可继续',
      passedFirstTry: '回答正确 · 一次通过',
      passedAfterRetry: '回答正确 · 纠错通过',
      wrongCardTitle: '还差一点 — 解析原因',
      whyChosenWrong: '为什么所选选项不正确：',
      whyCorrectRight: '为什么正确答案成立：',
      correctCardTitle: '概念已掌握',
      prevQuestion: '上一题',
      nextQuestion: '下一题',
      completeStepBtn: '完成本步并继续',
      stepCompletedBanner: '全部 5 道测验题已掌握！可以进入下一步。',
    },
    tutor: {
      title: 'AI 导师',
      stepContext: (num) => `第 ${num} 步上下文`,
      historyBtn: '聊天记录',
      newChatBtn: '新对话',
      chatHistoryTitle: '学习对话历史',
      chatHistorySubtitle: '已保存的 AI 导师对话',
      noThreads: '暂无已保存的对话记录。',
      chatsEmptyAction: '在下方提问或点击「+ 新对话」开始交流。',
      untitledChat: '新学习对话',
      deleteConfirm: '删除',
      openInTutor: '打开对话',
      quickTriggers: {
        simpler: '更通俗地解释',
        example: '举个现实例子',
        whyMissed: '为什么会选错？',
        extraCheck: '再来 1 道练习题',
      },
      readyTitle: '上下文感知 AI 导师已就绪',
      readyDesc: (pacing) => `了解当前步骤、考纲目标、${pacing} 节奏以及您选错的测验选项。`,
      you: '您',
      aiTutor: 'AI 导师',
      expandBtn: '展开详细解答',
      thinking: '思考中...',
      inputPlaceholder: '针对这一步提问...',
    },
    wrapUp: {
      completeTag: '学习完成',
      subtitle: '查看下方各考纲要点的掌握情况，并针对薄弱步骤进行专项巩固。',
      firstTryAccuracy: '一次通过率',
      passedFirstTry: '一次通过',
      neededRetry: '需要重练',
      drillWeakBtn: (count) => `仅巩固薄弱步骤 (${count})`,
      exportCheatSheet: '导出速记单',
      startNewTopic: '开始新主题',
      checklistTitle: '考纲掌握清单',
      roundItem: (round, item) => `第 ${round} 轮 · 第 ${item} 项`,
      passedFirstLabel: '一次通过',
      neededRetryLabel: (tries) => `重练通过 (${tries} 次)`,
    },
    teacher: {
      studioTag: '教师工作台',
      title: '生成教学讲义与学生任务',
      subtitle: '输入学科、年级与考纲主题，一键生成结构化教学材料 (Bahan Materi)、随堂题库及可分享任务码。',
      subjectLabel: '学科',
      subjectPlaceholder: '例如：生物、经济学、数学',
      gradeLabel: '年级 / 学段',
      gradePlaceholder: '例如：高一 / 大学基础课',
      topicLabel: '主题与考纲要求',
      topicPlaceholder: '例如：细胞膜结构、原核与真核细胞区别、病毒裂解与溶原周期...',
      generateBtn: '生成教学材料与任务',
      generatingBtn: '正在生成教学包...',
      validationError: '请填写学科与主题内容。',
      bahanMateriTitle: '教学讲义 (Bahan Materi)',
      objectivesTitle: '教学目标',
      quizIdeasTitle: '测验题库与解析',
      answerLabel: '正确答案：',
      shareBlockTitle: '可分享学生任务块',
      shareBlockDesc: '复制任务文本或分享码，学生可直接粘贴到自主学习工作区开始学习。',
      copyAssignmentBtn: '复制任务文本',
      copyCodeBtn: '复制分享码',
      recentPacksTitle: '最近生成的教学包',
      openInStudentMode: '在学生模式中预览',
      quickPresetsLabel: '快速预置主题（一键填充）',
    },
    drawers: {
      scratchpadTitle: '草稿本与计算器',
      calcLabel: '数学计算器 (+ - * / ^ sqrt sin cos log ln pi)',
      calcPlaceholder: '例如：(50 * 0.8) / 2',
      previewPrefix: '预览：',
      scratchpadNotesLabel: '学习草稿（自动保存）',
      scratchpadPlaceholder: '在此记录公式、推导过程或随堂要点...',
      jumpTitle: '跳转步骤',
      sprintHint: '冲刺模式会隐藏尚未解锁的后续步骤，帮助您一次专注一张卡片。',
      stepHiddenSprint: (num) => `第 ${num} 步 · 冲刺模式已隐藏`,
      cheatSheetTitle: '单页速记总结',
      copyText: '复制文本',
      printPdf: '打印 / PDF',
      summarySubtitle: 'studium.ai 学习总结',
      keyCheckPrefix: '核心答案：',
      apiKeyModalTitle: '您的 Gemini API 密钥',
      apiKeyModalDesc: '输入您自己的 Google AI Studio API 密钥，AI 请求将使用您自己的配额。仅保存在当前浏览器的本地存储中。',
      clearKey: '清除密钥',
      saveKey: '保存密钥',
    },
    motivational: {
      studyStep: [
        '一次专心学透一步——先用 30 秒在脑海中勾勒核心概念，再开始测验。',
        '每天简短而专注的复习，远胜过考前熬夜突击。',
        '状态很棒！留意每张卡片是如何紧扣考试目标展开的。',
        '您正在扎实构建长期记忆——主动思考并用 5 题小测验检验成果。',
      ],
      quizHalfway: [
        '测验已经完成一半——节奏很稳，继续保持！',
        '第 3 题检查点：核心概念正在牢固建立。',
        '状态不错！再答对两题即可掌握本步。',
      ],
      recoveredFromWrong: [
        '纠错漂亮！弄懂误区正是记忆最深刻的时候。',
        '您成功避开了常见陷阱——这在考试中非常关键。',
        '很好的调整！从错题中总结规律最能提升把握。',
      ],
      stepCompleted: [
        '本步已掌握！每次测验都在强化您的主动回忆。',
        '5 道题全部完成——准备好进入下一个知识点了。',
        '干得漂亮！带着这份节奏继续下一步。',
      ],
    },
    sessionHistory: {
      title: '学科学习记录',
      subtitle: '已保存的学习会话',
      toggleLabel: '打开或收起学科历史记录侧边栏',
      newSessionBtn: '新建学习',
      searchPlaceholder: '搜索学科或学习记录...',
      emptyTitle: '暂无学习会话',
      emptyDesc: '开始一个主题或打开示例卡片组——按学科整理的学习记录会保存在这里。',
      noMatches: '没有匹配的学习记录。',
      completedBadge: '已完成',
      inProgressBadge: '进行中',
      stepsProgress: (done, total) => `${done}/${total} 步`,
    },
  },
};

export function getTranslations(lang: AppLanguage): Translations {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}

export function getLanguageDisplayName(lang: AppLanguage): string {
  if (lang === 'id') return 'Bahasa Indonesia';
  if (lang === 'zh') return 'Simplified Chinese (简体中文)';
  return 'English';
}
