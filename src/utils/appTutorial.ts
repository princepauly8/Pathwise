import type { WorkspaceView } from '../types/study';

export interface TutorialStep {
  id: string;
  stepNumber: number;
  title: string;
  shortLabel: string;
  subtitle: string;
  workspaceView: WorkspaceView;
  workspaceLabel: string;
  estimatedSeconds: number;
  description: string;
  actionSteps: string[];
  proTip: string;
  ctaLabel: string;
  secondaryView?: {
    view: WorkspaceView;
    label: string;
  };
  keywords: string[];
}

export interface TutorialQuickTask {
  id: string;
  question: string;
  category: 'Getting Started' | 'Study & Notes' | 'Revision & Exams' | 'Collaboration & Plan';
  answer: string;
  workspaceView: WorkspaceView;
  actionLabel: string;
  relatedStepId: string;
  keywords: string[];
}

export const APP_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'learning-paths',
    stepNumber: 1,
    title: 'Explore Your 14-Chapter Learning Paths',
    shortLabel: 'Learning Paths',
    subtitle: 'Your board-aligned subject roadmap & chapter tracker',
    workspaceView: 'paths',
    workspaceLabel: 'Learning Paths',
    estimatedSeconds: 20,
    description:
      'Every subject in your syllabus is organized into 14 structured chapters from Foundations to Exam Mastery. Track completion percentages, earn XP and lesson badges, or add your own custom chapters anytime.',
    actionSteps: [
      'Pick any subject tab (Mathematics, Science, English, and more) to view all 14 chapters.',
      'Click a chapter row to inspect its key concepts, study tips, and difficulty focus.',
      'Use "Study Chapter" to open full notes or "Practice Quiz" to test your understanding.',
    ],
    proTip:
      'Need to switch boards (CBSE, ICSE, IB, IGCSE, or State Boards)? Use the Board Syllabus Sync bar right on the dashboard—your completed chapters are preserved when refreshing the same board.',
    ctaLabel: 'Open Learning Paths',
    keywords: ['chapters', 'roadmap', 'syllabus', 'board', 'subjects', 'mastery', 'badges', 'xp'],
  },
  {
    id: 'daily-goal',
    stepNumber: 2,
    title: 'Hit Your Daily Study Time Goal',
    shortLabel: 'Daily Study Goal',
    subtitle: 'Visual progress gauge, focus timer & 7-day consistency chart',
    workspaceView: 'paths',
    workspaceLabel: 'Dashboard Tracker',
    estimatedSeconds: 20,
    description:
      'Stay consistent every day with the Daily Study Time Goal tracker on your dashboard. Watch your progress ring fill up as you study, log quick sessions, or run the built-in live Focus Timer.',
    actionSteps: [
      'Tap +5m, +10m, or +15m after quick offline reading, or click "Start" on the Focus Timer while studying.',
      'Master a chapter, finish a quiz, or check off timetable slots to auto-credit real study minutes.',
      'Hit 100% of your daily target to lock in your daily streak and see your 7-day chart climb.',
    ],
    proTip:
      'Click "Adjust Target" on the tracker anytime to change your daily minute goal (e.g., 30 min on busy school days or 90 min before exams).',
    ctaLabel: 'Try Daily Goal Tracker',
    keywords: ['goal', 'timer', 'focus', 'streak', 'daily', 'minutes', 'progress', 'chart'],
  },
  {
    id: 'study-kit',
    stepNumber: 3,
    title: 'Master Chapters in the Study Kit',
    shortLabel: 'Study Kit & PDF',
    subtitle: 'Full notes, short notes, study shortcuts, visuals & PDF export',
    workspaceView: 'study',
    workspaceLabel: 'Study Kit',
    estimatedSeconds: 25,
    description:
      'Open any chapter in the Study Kit to generate structured Full Notes, concise Short Notes, Study Shortcuts, and Picture Representations. You can also listen hands-free with Read Aloud, dictate notes by voice, or export a clean PDF.',
    actionSteps: [
      'Choose a subject and chapter at the top of the Study Kit.',
      'Switch between Full Notes, Short Notes & Shortcuts, Visual Concept Map, and Your Notes.',
      'Click "Read Aloud" to listen while revising, or click "Export PDF" to download printable revision sheets.',
    ],
    proTip:
      'Use Voice Dictation inside "My Notes" to speak formulas or summaries quickly—Pathwise transcribes directly into your saved chapter notebook.',
    ctaLabel: 'Open Study Kit',
    keywords: ['notes', 'short notes', 'shortcuts', 'pdf', 'diagram', 'picture', 'read aloud', 'voice', 'audio'],
  },
  {
    id: 'exam-revision',
    stepNumber: 4,
    title: 'Retain More with Exam Revision & 1-4-7 Method',
    shortLabel: 'Exam Revision',
    subtitle: 'Revision Desk, Exam Crash Revision & spaced repetition',
    workspaceView: 'revision',
    workspaceLabel: 'Exam Revision',
    estimatedSeconds: 20,
    description:
      'Beat exam forgetting with three focused revision modes: the Revision Desk for rapid chapter recall, Exam Crash Revision for last-minute high-yield prep, and the 1-4-7 Study Method that schedules reviews on Day 1, Day 4, and Day 7.',
    actionSteps: [
      'Add freshly studied chapters to your 1-4-7 Spaced Repetition queue with one click.',
      'Check off Day 1, Day 4, and Day 7 reviews as they come due and schedule automatic study alerts.',
      'Switch to Exam Crash Revision before tests for rapid-fire formulas, traps, and must-know summaries.',
    ],
    proTip:
      'Scientific spacing works best when you review on Day 4 right before memory fades—let Pathwise schedule Day 4 and Day 7 alerts for you automatically.',
    ctaLabel: 'Open Exam Revision',
    keywords: ['revision', '1-4-7', 'crash', 'spaced repetition', 'exam', 'memory', 'recall'],
  },
  {
    id: 'youtube-classes',
    stepNumber: 5,
    title: 'Learn with YouTube Class Studio',
    shortLabel: 'YouTube Classes',
    subtitle: 'Language selection, curated video classes & instant class quizzes',
    workspaceView: 'youtube',
    workspaceLabel: 'YouTube Class',
    estimatedSeconds: 20,
    description:
      'Prefer learning by watching? Pick your preferred explanation language (English, Hindi, Malayalam, Tamil, Telugu, and more), watch chapter-aligned YouTube classes, and instantly generate quizzes and important questions from the video.',
    actionSteps: [
      'Select your preferred teaching language at the top of YouTube Class Studio.',
      'Paste any YouTube class link or pick a chapter lesson to study with structured notes.',
      'Click "Quiz from Class" or "Important Questions" to turn passive watching into active exam practice.',
    ],
    proTip:
      'Save your favorite revision videos to your library so you can re-open their generated important questions right before exam day.',
    ctaLabel: 'Open YouTube Class',
    keywords: ['youtube', 'video', 'language', 'hindi', 'malayalam', 'tamil', 'quiz from video', 'important questions'],
  },
  {
    id: 'practice-arena',
    stepNumber: 6,
    title: 'Test Yourself in Practice Arena & PYQs',
    shortLabel: 'Practice & PYQs',
    subtitle: 'Quizzes, example questions, aptitude & similar exam papers',
    workspaceView: 'practice',
    workspaceLabel: 'Practice',
    estimatedSeconds: 20,
    description:
      'Build real exam confidence across five practice formats: Chapter Quizzes, Worked Example Questions, Aptitude Drills, Previous Year Question Papers (PYQs), and AI-generated Similar Papers modeled on real board patterns.',
    actionSteps: [
      'Select a subject and chapter, then pick Quiz, Example Questions, Aptitude, or Previous Year Papers.',
      'Submit answers for instant explanations and score feedback that automatically updates your mastery.',
      'Use "Generate Similar Paper" on any Previous Year Paper to practice fresh questions with the exact same mark weightage.',
    ],
    proTip:
      'Scoring 80% or higher on a chapter quiz automatically marks that chapter as Mastered and logs 15 minutes toward your daily study goal.',
    ctaLabel: 'Open Practice Arena',
    keywords: ['quiz', 'practice', 'aptitude', 'example', 'pyq', 'previous year', 'similar paper', 'mock test'],
  },
  {
    id: 'planner-alerts',
    stepNumber: 7,
    title: 'Organize with Timetable, Study Alerts & Motivation',
    shortLabel: 'Planner & Alerts',
    subtitle: 'Daily schedule, custom topic reminders & optional motivation classes',
    workspaceView: 'planner',
    workspaceLabel: 'Planner',
    estimatedSeconds: 20,
    description:
      'Turn goals into a concrete routine. Check off daily Study Timetable blocks, schedule custom topic reminders via the bell icon, and recharge whenever you feel stuck with optional Motivation Classes.',
    actionSteps: [
      'Review or customize your daily Study Timetable blocks and check off slots as you finish them.',
      'Click the Bell icon in the top bar (or open Study Alerts) to schedule topic reminders with browser chimes.',
      'Visit Motivation Classes whenever you need a quick mindset reset or exam-stress strategy.',
    ],
    proTip:
      'Checking off any Study Timetable block automatically adds its duration to your Daily Study Goal tracker!',
    ctaLabel: 'Open Planner & Alerts',
    keywords: ['timetable', 'planner', 'schedule', 'alerts', 'reminders', 'bell', 'motivation'],
  },
  {
    id: 'buddy-ai-combine',
    stepNumber: 8,
    title: 'Ask Buddy AI & Study Together in Combine Study',
    shortLabel: 'Buddy AI & Combine',
    subtitle: '24/7 AI doubt solver, live friend rooms & 2-Year Premium Pass',
    workspaceView: 'tutor',
    workspaceLabel: 'Buddy AI',
    estimatedSeconds: 25,
    description:
      'Stuck on a tricky step? Chat with Buddy AI—even snap or upload a photo of a homework problem for step-by-step guidance. Want accountability? Start a Combine Study room to study live with friends over video, voice, and shared progress.',
    actionSteps: [
      'Open Buddy AI to ask chapter doubts, request simpler analogies, or upload a question photo.',
      'Open Combine Study to create a private room code and invite friends for video/voice study sessions.',
      'Enjoy a 30-day free trial of Buddy AI & Combine Study; unlock 2 full years anytime for ₹200 (or use code PATHWISE for ₹150).',
    ],
    proTip:
      'Learning Paths, Study Kit, Exam Revision, YouTube Class, Practice, and Planner always stay free—even after the 30-day trial ends.',
    ctaLabel: 'Open Buddy AI',
    secondaryView: {
      view: 'combine',
      label: 'Open Combine Study',
    },
    keywords: ['buddy ai', 'tutor', 'doubt', 'combine study', 'friends', 'video call', 'voice call', 'premium', 'discount', 'pathwise'],
  },
];

export const APP_TUTORIAL_QUICK_TASKS: TutorialQuickTask[] = [
  {
    id: 'task-daily-goal',
    question: 'How do I track my daily study time and keep my streak?',
    category: 'Getting Started',
    answer:
      'Use the Daily Study Time Goal card on your Learning Paths dashboard. Tap +5m/+10m/+15m, run the built-in Focus Timer, or complete chapters, quizzes, and timetable slots to fill your daily progress ring.',
    workspaceView: 'paths',
    actionLabel: 'Go to Dashboard',
    relatedStepId: 'daily-goal',
    keywords: ['daily', 'goal', 'timer', 'streak', 'minutes', 'tracker'],
  },
  {
    id: 'task-switch-board',
    question: 'How do I change my class, board syllabus, or subjects?',
    category: 'Getting Started',
    answer:
      'Click your profile button in the top-right corner (or "Manage Class & Syllabus" on the dashboard) to update your class, board (CBSE, ICSE, IB, IGCSE, State Boards), subjects, and daily minute target.',
    workspaceView: 'paths',
    actionLabel: 'Open Learning Paths',
    relatedStepId: 'learning-paths',
    keywords: ['class', 'board', 'syllabus', 'cbse', 'icse', 'subjects', 'profile'],
  },
  {
    id: 'task-export-pdf',
    question: 'How do I generate Full Notes, Short Notes, and export a PDF?',
    category: 'Study & Notes',
    answer:
      'Open any chapter in Study Kit. Generate Full Notes or Short Notes & Study Shortcuts, then click the Export PDF button to save a clean, print-ready study sheet.',
    workspaceView: 'study',
    actionLabel: 'Open Study Kit',
    relatedStepId: 'study-kit',
    keywords: ['pdf', 'export', 'print', 'full notes', 'short notes', 'shortcuts'],
  },
  {
    id: 'task-youtube-quiz',
    question: 'How do I watch YouTube classes in my language and get a quiz?',
    category: 'Study & Notes',
    answer:
      'Open YouTube Class, select your preferred language, choose or paste a class video, and click Generate Quiz or Important Questions right beside the player.',
    workspaceView: 'youtube',
    actionLabel: 'Open YouTube Class',
    relatedStepId: 'youtube-classes',
    keywords: ['youtube', 'language', 'video', 'quiz', 'important questions'],
  },
  {
    id: 'task-147-method',
    question: 'How does the 1-4-7 Study Method work?',
    category: 'Revision & Exams',
    answer:
      'Open Exam Revision and add any completed chapter to your 1-4-7 tracker. Pathwise automatically schedules recall checkpoints on Day 1, Day 4, and Day 7 and can set study alerts for each checkpoint.',
    workspaceView: 'revision',
    actionLabel: 'Open Exam Revision',
    relatedStepId: 'exam-revision',
    keywords: ['1-4-7', 'revision', 'spaced', 'crash', 'exam'],
  },
  {
    id: 'task-pyq-similar',
    question: 'How do I practice Previous Year Papers and Similar Questions?',
    category: 'Revision & Exams',
    answer:
      'Go to Practice, switch to the Previous Year Papers tab, choose a board exam year, and click Generate Similar Paper to practice fresh parallel questions with the same marking scheme.',
    workspaceView: 'practice',
    actionLabel: 'Open Practice Arena',
    relatedStepId: 'practice-arena',
    keywords: ['pyq', 'previous year', 'similar', 'paper', 'aptitude', 'quiz'],
  },
  {
    id: 'task-combine-study',
    question: 'How do I study live with friends on video or voice call?',
    category: 'Collaboration & Plan',
    answer:
      'Open Combine Study, create a room or enter a friend’s room code, share your invite link, and start a video/voice call with live study progress updates.',
    workspaceView: 'combine',
    actionLabel: 'Open Combine Study',
    relatedStepId: 'buddy-ai-combine',
    keywords: ['combine', 'friends', 'video', 'voice', 'call', 'room', 'invite'],
  },
  {
    id: 'task-discount-code',
    question: 'How do I apply a discount code like PATHWISE for the 2-Year Pass?',
    category: 'Collaboration & Plan',
    answer:
      'Open your Profile modal and click the 2-Year Premium Pass button. Enter code PATHWISE in the Referral / Discount Code box and click Apply Code to reduce the ₹200 pass to ₹150.',
    workspaceView: 'paths',
    actionLabel: 'Open Learning Paths',
    relatedStepId: 'buddy-ai-combine',
    keywords: ['discount', 'code', 'pathwise', '150', '200', 'premium', 'razorpay', 'trial'],
  },
];

const TUTORIAL_STORAGE_PREFIX = 'pathwise_app_tutorial_done_v1_';

function getTutorialStorageKey(profileId?: string | null): string {
  return `${TUTORIAL_STORAGE_PREFIX}${profileId || 'guest'}`;
}

export function hasCompletedAppTutorial(profileId?: string | null): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(getTutorialStorageKey(profileId)) === '1';
  } catch {
    return false;
  }
}

export function markAppTutorialCompleted(profileId?: string | null): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(getTutorialStorageKey(profileId), '1');
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function resetAppTutorialProgress(profileId?: string | null): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(getTutorialStorageKey(profileId));
  } catch {
    // Ignore storage failures
  }
}

export function filterTutorialQuickTasks(query: string): TutorialQuickTask[] {
  const q = query.trim().toLowerCase();
  if (!q) return APP_TUTORIAL_QUICK_TASKS;
  return APP_TUTORIAL_QUICK_TASKS.filter(
    (task) =>
      task.question.toLowerCase().includes(q) ||
      task.answer.toLowerCase().includes(q) ||
      task.category.toLowerCase().includes(q) ||
      task.keywords.some((kw) => kw.toLowerCase().includes(q))
  );
}

export function getTutorialStepIndexById(stepId: string): number {
  const idx = APP_TUTORIAL_STEPS.findIndex((step) => step.id === stepId);
  return idx >= 0 ? idx : 0;
}
