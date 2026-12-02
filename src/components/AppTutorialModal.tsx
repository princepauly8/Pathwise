import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Flame,
  GraduationCap,
  HelpCircle,
  Layers,
  Play,
  Search,
  Sparkles,
  Target,
  Users,
  Video,
  X,
} from 'lucide-react';
import type { StudentProfile, WorkspaceView } from '../types/study';
import {
  APP_TUTORIAL_STEPS,
  filterTutorialQuickTasks,
  getTutorialStepIndexById,
  type TutorialStep,
} from '../utils/appTutorial';

interface AppTutorialModalProps {
  profile: StudentProfile | null;
  initialStepIndex?: number;
  isCompleted: boolean;
  onClose: () => void;
  onComplete: () => void;
  onNavigateView: (view: WorkspaceView, focusSectionId?: string) => void;
  onOpenSubscription?: () => void;
}

function getStepIcon(stepId: string) {
  switch (stepId) {
    case 'learning-paths':
      return Compass;
    case 'daily-goal':
      return Target;
    case 'study-kit':
      return BookOpen;
    case 'exam-revision':
      return Layers;
    case 'youtube-classes':
      return Video;
    case 'practice-arena':
      return ClipboardCheck;
    case 'planner-alerts':
      return CalendarClock;
    case 'buddy-ai-combine':
      return Sparkles;
    default:
      return GraduationCap;
  }
}

function StepMiniVisual({ step, profile }: { step: TutorialStep; profile: StudentProfile | null }) {
  const studentFirstName = profile?.name?.split(' ')[0] || 'Student';
  const syllabus = profile?.syllabus || 'CBSE';
  const dailyTarget = profile?.dailyMinutes || 45;

  if (step.id === 'learning-paths') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#0F172A] dark:text-slate-100">
            {syllabus} · 14-Chapter Subject Roadmap
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#0284C7] dark:text-sky-400">
            Ch 01 → Ch 14
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-2">
            <p className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">Ch 01</p>
            <p className="text-slate-700 dark:text-slate-200 font-medium truncate">Mastered</p>
          </div>
          <div className="rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 px-2.5 py-2">
            <p className="font-mono text-[#0284C7] dark:text-sky-400 font-semibold">Ch 02</p>
            <p className="text-slate-700 dark:text-slate-200 font-medium truncate">In Progress</p>
          </div>
          <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-2">
            <p className="font-mono text-slate-500 dark:text-slate-400 font-semibold">Ch 03–14</p>
            <p className="text-slate-600 dark:text-slate-300 font-medium truncate">Up Next</p>
          </div>
        </div>
      </div>
    );
  }

  if (step.id === 'daily-goal') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-slate-100">
            <Flame className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>{studentFirstName}’s Daily Target</span>
          </div>
          <p className="font-mono text-lg font-bold text-[#0284C7] dark:text-sky-400 tabular-nums">
            {dailyTarget} min / day
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Quick log (+5m / +10m / +15m) · Live Focus Timer · 7-Day Chart
          </p>
        </div>
        <div className="shrink-0 w-14 h-14 rounded-full border-4 border-[#0284C7] dark:border-sky-400 bg-white dark:bg-slate-900 flex flex-col items-center justify-center">
          <span className="font-mono text-xs font-bold text-[#0F172A] dark:text-slate-100">100%</span>
          <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold">Goal</span>
        </div>
      </div>
    );
  }

  if (step.id === 'study-kit') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
        {['Full Notes', 'Short Notes', 'Picture Map', 'Export PDF'].map((item) => (
          <div
            key={item}
            className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-2 text-center font-semibold text-slate-700 dark:text-slate-200"
          >
            {item}
          </div>
        ))}
      </div>
    );
  }

  if (step.id === 'exam-revision') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 flex items-center justify-between gap-2 text-xs">
        {[
          { day: 'Day 1', label: 'First Recall' },
          { day: 'Day 4', label: 'Reinforce' },
          { day: 'Day 7', label: 'Lock Memory' },
        ].map((item, idx) => (
          <React.Fragment key={item.day}>
            <div className="flex-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-2 text-center">
              <p className="font-mono font-bold text-[#0284C7] dark:text-sky-400">{item.day}</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">{item.label}</p>
            </div>
            {idx < 2 && <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />}
          </React.Fragment>
        ))}
      </div>
    );
  }

  if (step.id === 'youtube-classes') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-semibold text-[#0F172A] dark:text-slate-100">
          <Play className="w-4 h-4 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
          <span>Choose Language → Watch Class → Generate Quiz &amp; Key Questions</span>
        </div>
      </div>
    );
  }

  if (step.id === 'practice-arena') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
        {['Quiz Mode', 'Worked Examples', 'Aptitude Drills', 'PYQ + Similar'].map((mode) => (
          <div
            key={mode}
            className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-2 text-center font-semibold text-slate-700 dark:text-slate-200"
          >
            {mode}
          </div>
        ))}
      </div>
    );
  }

  if (step.id === 'planner-alerts') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2">
          <p className="font-semibold text-[#0F172A] dark:text-slate-100">Daily Timetable</p>
          <p className="text-slate-500 dark:text-slate-400">Auto-logs study time</p>
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2">
          <p className="font-semibold text-[#0F172A] dark:text-slate-100">Smart Study Alerts</p>
          <p className="text-slate-500 dark:text-slate-400">Topic reminders + chimes</p>
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2">
          <p className="font-semibold text-[#0F172A] dark:text-slate-100">Motivation Classes</p>
          <p className="text-slate-500 dark:text-slate-400">Optional focus boosts</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
      <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-[#0284C7] dark:text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#0F172A] dark:text-slate-100">Buddy AI Tutor</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Step-by-step explanations &amp; photo doubt solver
          </p>
        </div>
      </div>
      <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex items-start gap-2.5">
        <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#0F172A] dark:text-slate-100">Combine Study Rooms</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Live video/voice rooms with friends + shared goals
          </p>
        </div>
      </div>
    </div>
  );
}

export const AppTutorialModal: React.FC<AppTutorialModalProps> = ({
  profile,
  initialStepIndex = 0,
  isCompleted,
  onClose,
  onComplete,
  onNavigateView,
  onOpenSubscription,
}) => {
  const [activeTab, setActiveTab] = useState<'tour' | 'quick-guide'>('tour');
  const [stepIndex, setStepIndex] = useState<number>(() =>
    Math.min(Math.max(initialStepIndex, 0), APP_TUTORIAL_STEPS.length - 1)
  );
  const [visitedIds, setVisitedIds] = useState<Set<string>>(
    () => new Set([APP_TUTORIAL_STEPS[Math.min(Math.max(initialStepIndex, 0), APP_TUTORIAL_STEPS.length - 1)].id])
  );
  const [quickQuery, setQuickQuery] = useState('');

  const currentStep = APP_TUTORIAL_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === APP_TUTORIAL_STEPS.length - 1;
  const progressPercent = Math.round(((stepIndex + 1) / APP_TUTORIAL_STEPS.length) * 100);
  const StepIcon = getStepIcon(currentStep.id);

  const filteredTasks = useMemo(() => filterTutorialQuickTasks(quickQuery), [quickQuery]);

  const goToStep = (nextIndex: number) => {
    const clamped = Math.min(Math.max(nextIndex, 0), APP_TUTORIAL_STEPS.length - 1);
    setStepIndex(clamped);
    setVisitedIds((prev) => {
      const next = new Set(prev);
      next.add(APP_TUTORIAL_STEPS[clamped].id);
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (activeTab !== 'tour') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.key === 'ArrowRight' && stepIndex < APP_TUTORIAL_STEPS.length - 1) {
        goToStep(stepIndex + 1);
      } else if (event.key === 'ArrowLeft' && stepIndex > 0) {
        goToStep(stepIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, stepIndex, onClose]);

  const handleFinish = () => {
    onComplete();
    onClose();
  };

  const handleTryLive = (view: WorkspaceView, focusSectionId?: string) => {
    if (isLast) {
      onComplete();
    }
    onClose();
    onNavigateView(view, focusSectionId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-tutorial-modal-title"
      data-testid="app-tutorial-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/70 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0284C7]/10 dark:bg-sky-500/15 border border-[#0284C7]/25 dark:border-sky-400/25 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                  Interactive App Usage Tutorial
                </p>
                <h2
                  id="app-tutorial-modal-title"
                  className="font-display text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-slate-100 leading-tight"
                >
                  How to Use Pathwise
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close app tutorial"
              className="sm:hidden p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5">
            <div
              role="tablist"
              aria-label="Tutorial view mode"
              className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'tour'}
                data-testid="tutorial-tab-tour"
                onClick={() => setActiveTab('tour')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'tour'
                    ? 'bg-[#0F172A] dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                Guided Tour (8 Steps)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'quick-guide'}
                data-testid="tutorial-tab-quick-guide"
                onClick={() => setActiveTab('quick-guide')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'quick-guide'
                    ? 'bg-[#0F172A] dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                How Do I…? Guide
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close app tutorial"
              data-testid="tutorial-close-btn"
              className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        {activeTab === 'tour' ? (
          <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12">
            {/* Left Step Rail (desktop) + compact step strip (mobile) */}
            <aside
              aria-label="Tutorial steps"
              className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-[#F8FAFC]/70 dark:bg-slate-950/40 p-3 sm:p-4"
            >
              <div className="hidden md:flex items-center justify-between mb-3 px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Walkthrough Modules
                </span>
                <span className="font-mono text-xs font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums">
                  {progressPercent}%
                </span>
              </div>

              <div className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-x-visible pb-1 md:pb-0">
                {APP_TUTORIAL_STEPS.map((step, idx) => {
                  const active = idx === stepIndex;
                  const visited = visitedIds.has(step.id) && idx < stepIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      data-testid={`tutorial-step-nav-${step.stepNumber}`}
                      onClick={() => goToStep(idx)}
                      className={`flex items-center gap-2.5 text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap md:whitespace-normal shrink-0 md:shrink ${
                        active
                          ? 'bg-white dark:bg-slate-900 border-[#0284C7] dark:border-sky-400 text-[#0F172A] dark:text-slate-100 shadow-xs'
                          : 'bg-transparent border-transparent hover:bg-white/80 dark:hover:bg-slate-900/60 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#0284C7] text-white'
                            : visited || isCompleted
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400'
                              : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {visited && !active ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          step.stepNumber
                        )}
                      </span>
                      <span className="text-xs font-semibold leading-snug">{step.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Active Step Detail */}
            <section className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                {/* Progress bar + meta */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      data-testid="tutorial-step-counter"
                      className="font-mono font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums"
                    >
                      Step {currentStep.stepNumber} of {APP_TUTORIAL_STEPS.length} · {currentStep.workspaceLabel}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      ~{currentStep.estimatedSeconds}s read
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#0284C7] dark:bg-sky-400 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Title & description */}
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/70 flex items-center justify-center shrink-0">
                      <StepIcon className="w-5 h-5 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
                    </div>
                    <div>
                      <h3
                        data-testid="tutorial-step-title"
                        className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A] dark:text-slate-100 leading-tight"
                      >
                        {currentStep.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        {currentStep.subtitle}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentStep.description}
                  </p>
                </div>

                {/* Mini Visual Preview */}
                <StepMiniVisual step={currentStep} profile={profile} />

                {/* Numbered 3-Step Checklist */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    How to use it in 3 quick steps
                  </p>
                  <ol className="space-y-2">
                    {currentStep.actionSteps.map((action, idx) => (
                      <li
                        key={action}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <span className="w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px] font-bold text-[#0F172A] dark:text-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-snug">{action}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Pro Tip */}
                <div className="rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/35 px-4 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <span className="font-semibold text-[#0284C7] dark:text-sky-400">Study Tip: </span>
                  {currentStep.proTip}
                </div>

                {/* Live Try-It Actions */}
                {profile && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="tutorial-try-live-btn"
                      onClick={() =>
                        handleTryLive(
                          currentStep.workspaceView,
                          currentStep.id === 'daily-goal' ? 'daily-study-goal-tracker' : undefined
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0284C7] dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/50 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>{currentStep.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    {currentStep.secondaryView && (
                      <button
                        type="button"
                        onClick={() => handleTryLive(currentStep.secondaryView!.view)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>{currentStep.secondaryView.label}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    {currentStep.id === 'buddy-ai-combine' && onOpenSubscription && (
                      <button
                        type="button"
                        onClick={() => {
                          onComplete();
                          onClose();
                          onOpenSubscription();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>View 2-Year Pass &amp; Discount Codes</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Footer Nav Controls */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  data-testid="tutorial-prev-btn"
                  disabled={isFirst}
                  onClick={() => goToStep(stepIndex - 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100 transition-colors cursor-pointer"
                  >
                    Close
                  </button>

                  {isLast ? (
                    <button
                      type="button"
                      data-testid="tutorial-finish-btn"
                      onClick={handleFinish}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Finish Tutorial</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="tutorial-next-btn"
                      onClick={() => goToStep(stepIndex + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* Quick "How Do I...?" Searchable Directory */
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="tutorial-quick-search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search how to do anything (e.g., PDF, 1-4-7, timer, YouTube, PATHWISE)..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#0284C7] dark:focus:border-sky-400 focus:outline-none"
              />
            </div>

            {filteredTasks.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/40 p-8 text-center space-y-2">
                <HelpCircle className="w-6 h-6 text-slate-400 mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                  No matching guide items found
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Try searching for &ldquo;PDF&rdquo;, &ldquo;timer&rdquo;, &ldquo;1-4-7&rdquo;, &ldquo;YouTube&rdquo;, or &ldquo;PATHWISE&rdquo;.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredTasks.map((task) => (
                  <article
                    key={task.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                        {task.category}
                      </p>
                      <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-100 leading-snug">
                        {task.question}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {task.answer}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          goToStep(getTutorialStepIndexById(task.relatedStepId));
                          setActiveTab('tour');
                        }}
                        className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100 cursor-pointer"
                      >
                        Read full step
                      </button>
                      {profile && (
                        <button
                          type="button"
                          onClick={() => {
                            if (task.id === 'task-discount-code' && onOpenSubscription) {
                              onClose();
                              onOpenSubscription();
                              return;
                            }
                            handleTryLive(task.workspaceView);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline cursor-pointer"
                        >
                          <span>{task.id === 'task-discount-code' ? 'Open 2-Year Pass' : task.actionLabel}</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
