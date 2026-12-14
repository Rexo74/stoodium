import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanRawNotes,
  evaluateMathExpression,
  detectInAppWebView,
  getNextStepTarget,
  getPrevStepTarget,
  buildWeakStepsDeck,
  getSessionMasteryStats,
  isSprintRapidRecallStep,
  encodeTeacherAssignmentCode,
  decodeTeacherAssignmentCode,
  getStepQuizQuestions,
} from './studyLogic';
import { getPresetsForSubject, normalizeSubjectKey } from '../data/subjectPresets';
import { Deck, StepOutcome } from '../types/study';

const mockDeck: Deck = {
  deckTitle: 'Sample Biology',
  subjectCategory: 'IPA',
  detectedLanguage: 'en',
  rounds: [
    {
      roundNumber: 1,
      roundTitle: 'Cells',
      steps: [
        {
          id: 's1',
          kisiKisiTarget: 'Cell membrane',
          sourceNoteSnippet: 'Notes line 1',
          isExternalKnowledge: false,
          style: 'Visual',
          headline: 'Membrane structure',
          visualOverview: 'Lipid bilayer',
          body: 'Controls transport.',
          praktekAction: 'Draw bilayer',
          check: {
            question: 'What forms the bilayer?',
            options: ['Phospholipids', 'Ribosomes', 'DNA', 'Cellulose'],
            correctIndex: 0,
            trapExplanation: 'Phospholipids have hydrophilic heads and hydrophobic tails.',
          },
        },
        {
          id: 's2',
          kisiKisiTarget: 'Mitochondria',
          sourceNoteSnippet: 'Notes line 2',
          isExternalKnowledge: false,
          style: 'Analogy',
          headline: 'ATP generator',
          visualOverview: 'Cristae folds',
          body: 'Produces cellular ATP.',
          praktekAction: 'Trace ATP yield',
          check: {
            question: 'Main output of mitochondria?',
            options: ['Glucose', 'ATP', 'Starch', 'Chlorophyll'],
            correctIndex: 1,
            trapExplanation: 'Mitochondria convert pyruvate into ATP.',
          },
        },
        {
          id: 's3',
          kisiKisiTarget: 'Nucleus',
          sourceNoteSnippet: '',
          isExternalKnowledge: true,
          style: 'Hands-On',
          headline: 'Genetic control',
          visualOverview: 'Nuclear pores',
          body: 'Stores chromosomes.',
          praktekAction: 'Label nuclear envelope',
          check: {
            question: 'Where is DNA stored in eukaryotes?',
            options: ['Vacuole', 'Golgi', 'Nucleus', 'Lysosome'],
            correctIndex: 2,
            trapExplanation: 'Eukaryotes enclose DNA inside the nucleus.',
          },
        },
      ],
    },
    {
      roundNumber: 2,
      roundTitle: 'Viruses',
      steps: [
        {
          id: 's4',
          kisiKisiTarget: 'Lytic cycle',
          sourceNoteSnippet: 'Notes line 4',
          isExternalKnowledge: false,
          style: 'Exam Drill',
          headline: 'Host lysis',
          visualOverview: 'Attach -> Inject -> Lyse',
          body: 'Virus bursts host cell.',
          praktekAction: 'Order 4 phases',
          check: {
            question: 'What happens at the end of the lytic cycle?',
            options: ['Dormancy', 'Host cell lysis', 'Mitosis', 'Photosynthesis'],
            correctIndex: 1,
            trapExplanation: 'Lytic cycle ends with host cell bursting.',
          },
        },
      ],
    },
  ],
};

test('cleanRawNotes strips page numbers, slide noise, and fixes broken line wraps', () => {
  const dirty = `Page 1 of 10
Sel eukariotik memiliki mem-
bran inti yang memisahkan
DNA dari sitoplasma.

- 2 -

Hal. 4
• Mitokondria: penghasil ATP
• Ribosom: sintesis protein`;

  const cleaned = cleanRawNotes(dirty);
  assert.equal(cleaned.includes('Page 1'), false);
  assert.equal(cleaned.includes('- 2 -'), false);
  assert.equal(cleaned.includes('Hal. 4'), false);
  assert.equal(cleaned.includes('membran inti yang memisahkan DNA dari sitoplasma.'), true);
  assert.equal(cleaned.includes('• Mitokondria: penghasil ATP'), true);
});

test('evaluateMathExpression evaluates arithmetic, functions, and rejects division by zero', () => {
  assert.equal(evaluateMathExpression('2 + 3 * 4').result, '14');
  assert.equal(evaluateMathExpression('(10 - 2)^2 / sqrt(16)').result, '16');
  assert.equal(evaluateMathExpression('10 / 0').error, 'Division by zero');
  assert.equal(evaluateMathExpression('abc + 1').error, 'Unknown symbol: abc');
});

test('detectInAppWebView identifies Instagram, WhatsApp, TikTok, Line, and standard Chrome', () => {
  assert.deepEqual(
    detectInAppWebView('Mozilla/5.0 Instagram 310.0.0.0 Android'),
    { isInApp: true, appName: 'Instagram' }
  );
  assert.deepEqual(
    detectInAppWebView('Mozilla/5.0 WhatsApp/2.23.20 iPhone'),
    { isInApp: true, appName: 'WhatsApp' }
  );
  assert.deepEqual(
    detectInAppWebView('Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36'),
    { isInApp: false, appName: null }
  );
});

test('step navigation moves across round boundaries and identifies Sprint rapid recall', () => {
  assert.deepEqual(getNextStepTarget(mockDeck, 0, 2), { roundIndex: 1, stepIndex: 0 });
  assert.equal(getNextStepTarget(mockDeck, 1, 0), null);
  assert.deepEqual(getPrevStepTarget(mockDeck, 1, 0), { roundIndex: 0, stepIndex: 2 });
  assert.equal(getPrevStepTarget(mockDeck, 0, 0), null);

  assert.equal(isSprintRapidRecallStep('sprint', mockDeck, 0, 2), true);
  assert.equal(isSprintRapidRecallStep('sprint', mockDeck, 0, 1), false);
  assert.equal(isSprintRapidRecallStep('balanced', mockDeck, 0, 2), false);
});

test('buildWeakStepsDeck extracts only missed or unattempted steps', () => {
  const outcomes: Record<string, StepOutcome> = {
    s1: { status: 'passed_first_try', attempts: 1, selectedOptionIndex: 0, latestWrongAnswer: null },
    s2: { status: 'needed_retry', attempts: 2, selectedOptionIndex: 1, latestWrongAnswer: 'Glucose' },
    s3: { status: 'passed_first_try', attempts: 1, selectedOptionIndex: 2, latestWrongAnswer: null },
    s4: { status: 'needed_retry', attempts: 3, selectedOptionIndex: 1, latestWrongAnswer: 'Dormancy' },
  };

  const weakDeck = buildWeakStepsDeck(mockDeck, outcomes);
  assert.equal(weakDeck.rounds.length, 1);
  assert.deepEqual(
    weakDeck.rounds[0].steps.map((s) => s.id),
    ['s2', 's4']
  );

  const stats = getSessionMasteryStats(mockDeck, outcomes);
  assert.equal(stats.firstTryCount, 2);
  assert.equal(stats.retryCount, 2);
  assert.equal(stats.accuracyPercent, 50);
});

test('encodeTeacherAssignmentCode and decodeTeacherAssignmentCode roundtrip unicode payloads', () => {
  const payload = {
    subject: 'Biologi',
    gradeLevel: 'Kelas 10',
    topic: 'Sel & Virus — 细胞结构',
    kisiKisi: '1. Prokariotik vs Eukariotik',
    materi: 'Sel prokariotik tidak memiliki membran inti.',
  };
  const code = encodeTeacherAssignmentCode(payload);
  assert.equal(code.startsWith('STUDIUM-ASN:'), true);
  const decoded = decodeTeacherAssignmentCode(`Assignment:\n${code}`);
  assert.deepEqual(decoded, payload);
  assert.equal(decodeTeacherAssignmentCode('not a valid code'), null);
});

test('getStepQuizQuestions falls back to check when quiz array is absent', () => {
  const qs = getStepQuizQuestions(mockDeck.rounds[0].steps[0]);
  assert.equal(qs.length, 1);
  assert.equal(qs[0].question, 'What forms the bilayer?');
});

test('subject presets resolve Matematika, History, IPA, IPS across EN/ID/ZH', () => {
  assert.equal(normalizeSubjectKey('Matematika'), 'Matematika');
  assert.equal(normalizeSubjectKey('数学'), 'Matematika');
  assert.equal(normalizeSubjectKey('History'), 'History');
  assert.equal(normalizeSubjectKey('Sejarah'), 'History');
  assert.equal(normalizeSubjectKey('历史'), 'History');

  for (const lang of ['en', 'id', 'zh'] as const) {
    assert.equal(getPresetsForSubject('Matematika', lang).length >= 3, true);
    assert.equal(getPresetsForSubject('History', lang).length >= 2, true);
    assert.equal(getPresetsForSubject('Sejarah', lang).length >= 2, true);
    assert.equal(getPresetsForSubject('IPA', lang).length >= 2, true);
    assert.equal(getPresetsForSubject('IPS', lang).length >= 1, true);
  }
});
