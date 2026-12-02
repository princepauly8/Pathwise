import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import type { StudentProfile } from '../types/study';
import {
  computeDailyStudyGoalStatus,
  type DailyGoalStage,
} from '../utils/dailyStudyGoal';
import { calculateStudyStreak } from '../utils/learningPath';
import type { CelebrationPayload } from '../utils/achievements';

interface DailyStudyGoalTrackerProps {
  profile: StudentProfile;
  onLogStudyMinutes: (minutes: number) => void;
  onOpenProfileModal: () => void;
  onTriggerCelebration: (payload: CelebrationPayload) => void;
}

const QUICK_ADD_OPTIONS = [5, 10, 15] as const;

function formatTimerClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getStageAccent(stage: DailyGoalStage): {
  stroke: string;
  barFill: string;
  textClass: string;
} {
  if (stage === 'goal_reached') {
    return {
      stroke: '#059669',
      barFill: 'bg-[#059669] dark:bg-emerald-400',
      textClass: 'text-[#059669] dark:text-emerald-400',
    };
  }
  if (stage === 'almost_there') {
    return {
      stroke: '#0284C7',
      barFill: 'bg-[#0284C7] dark:bg-sky-400',
      textClass: 'text-[#0284C7] dark:text-sky-400',
    };
  }
  if (stage === 'halfway' || stage === 'warming_up') {
    return {
      stroke: '#0284C7',
      barFill: 'bg-[#0284C7] dark:bg-sky-400',
      textClass: 'text-[#0284C7] dark:text-sky-400',
    };
  }
  return {
    stroke: '#D97706',
    barFill: 'bg-amber-500 dark:bg-amber-400',
    textClass: 'text-amber-700 dark:text-amber-400',
  };
}

export const DailyStudyGoalTracker: React.FC<DailyStudyGoalTrackerProps> = ({
  profile,
  onLogStudyMinutes,
  onOpenProfileModal,
  onTriggerCelebration,
}) => {
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const streak = useMemo(
    () => calculateStudyStreak(profile.completedDates),
    [profile.completedDates]
  );

  const status = useMemo(
    () =>
      computeDailyStudyGoalStatus({
        dailyStudyLog: profile.dailyStudyLog,
        completedDates: profile.completedDates,
        targetMinutes: profile.dailyMinutes,
        studentName: profile.name,
        currentStreak: streak.currentStreak,
      }),
    [
      profile.dailyStudyLog,
      profile.completedDates,
      profile.dailyMinutes,
      profile.name,
      streak.currentStreak,
    ]
  );

  useEffect(() => {
    if (!isTimerRunning) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isTimerRunning]);

  const accent = getStageAccent(status.stage);

  // SVG circular gauge geometry
  const ringSize = 136;
  const strokeWidth = 11;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(100, status.percentComplete) / 100);

  const handleSaveTimerSession = () => {
    const loggedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    setIsTimerRunning(false);
    setElapsedSeconds(0);
    onLogStudyMinutes(loggedMinutes);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setElapsedSeconds(0);
  };

  const handleCelebrateGoal = () => {
    onTriggerCelebration({
      id: `daily-goal-${status.todayKey}-${Date.now()}`,
      title: `Daily ${status.targetMinutes}-Minute Study Goal Reached!`,
      subtitle:
        status.extraMinutes > 0
          ? `${status.minutesStudied} minutes studied today (+${status.extraMinutes} min bonus).`
          : `You hit 100% of your ${status.targetMinutes}-minute target today. Keep the streak alive!`,
      kind: 'streak_milestone',
      tier: status.extraMinutes >= 15 ? 'gold' : 'silver',
    });
  };

  return (
    <section
      id="daily-study-goal-tracker"
      aria-label="Daily study time goal progress tracker"
      data-testid="daily-study-goal-tracker"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6"
    >
      {/* Top Row: Title + Clean Unboxed Metadata + Target Adjustment */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Daily Study Target <span aria-hidden="true">·</span>{' '}
            <span className="font-mono tabular-nums text-[#0F172A] dark:text-slate-100 font-semibold">
              {status.targetMinutes} min/day
            </span>{' '}
            <span aria-hidden="true">·</span>{' '}
            <span
              data-testid="daily-goal-status-label"
              className={`font-semibold ${accent.textClass}`}
            >
              {status.statusLabel}
            </span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A] dark:text-slate-100">
            Today’s Study Time Progress
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenProfileModal}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          Adjust Target ({status.targetMinutes}m)
        </button>
      </div>

      {/* Main 12-Col Body: Ring + Encouragement & Controls (7 cols) | 7-Day Study Minutes Chart (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Visual Circular Progress Ring + Encouragement + Live Timer & Quick-Log Actions */}
        <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Circular Gauge */}
          <div className="relative flex items-center justify-center shrink-0">
            <svg
              width={ringSize}
              height={ringSize}
              viewBox={`0 0 ${ringSize} ${ringSize}`}
              role="img"
              aria-label={`Daily study time progress: ${status.minutesStudied} of ${status.targetMinutes} minutes (${status.percentComplete}%)`}
              className="-rotate-90"
            >
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-slate-100 dark:text-slate-800"
              />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke={accent.stroke}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span
                data-testid="daily-goal-percent"
                className="font-mono text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-slate-100 tabular-nums"
              >
                {status.percentComplete}%
              </span>
              <span
                data-testid="daily-goal-minutes-readout"
                className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums mt-0.5"
              >
                {status.minutesStudied} / {status.targetMinutes}m
              </span>
            </div>
          </div>

          {/* Coaching Message + Segmented Milestone Bar + Controls */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-start gap-2">
                {status.stage === 'goal_reached' ? (
                  <CheckCircle2
                    className="w-5 h-5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <Target
                    className="w-5 h-5 text-[#0284C7] dark:text-sky-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <h3
                  data-testid="daily-goal-encouragement"
                  className="text-base font-semibold text-[#0F172A] dark:text-slate-100 leading-snug"
                >
                  {status.encouragementHeadline}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-7">
                {status.encouragementTip}
              </p>
            </div>

            {/* Linear Progress Bar with 25% / 50% / 75% / 100% Milestone Markers */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-400">
                  {status.remainingMinutes > 0
                    ? `${status.remainingMinutes} min left to hit today’s goal`
                    : `Daily target complete${
                        status.extraMinutes > 0 ? ` (+${status.extraMinutes} min extra)` : ''
                      }`}
                </span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {status.minutesStudied}m / {status.targetMinutes}m
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={status.percentComplete}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily study goal completion"
                className="relative h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
              >
                <div
                  className={`h-full ${accent.barFill} transition-transform duration-200 origin-left`}
                  style={{
                    transform: `scaleX(${Math.max(
                      status.minutesStudied > 0 ? 0.03 : 0,
                      status.percentComplete / 100
                    )})`,
                  }}
                />
              </div>
              <div className="grid grid-cols-4 text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                <span>25%</span>
                <span className="text-center">50%</span>
                <span className="text-center">75%</span>
                <span className="text-right text-slate-600 dark:text-slate-300 font-medium">
                  Target ({status.targetMinutes}m)
                </span>
              </div>
            </div>

            {/* Interactive Focus Timer & Quick Minute Logging */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {QUICK_ADD_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  data-testid={`quick-log-${mins}m-btn`}
                  onClick={() => onLogStudyMinutes(mins)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-slate-100 bg-[#F8FAFC] dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/50 border border-slate-200 dark:border-slate-700 hover:border-[#0284C7] dark:hover:border-sky-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
                  {mins}m
                </button>
              ))}

              {/* Built-in Study Focus Timer */}
              <div className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 bg-white dark:bg-slate-800/70">
                <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
                <span
                  data-testid="daily-focus-timer-display"
                  className="font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-slate-100 min-w-[40px]"
                >
                  {formatTimerClock(elapsedSeconds)}
                </span>
                <button
                  type="button"
                  data-testid="daily-focus-timer-toggle"
                  onClick={() => setIsTimerRunning((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 rounded transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isTimerRunning ? (
                    <>
                      <Pause className="w-3 h-3" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" aria-hidden="true" />
                      {elapsedSeconds > 0 ? 'Resume' : 'Timer'}
                    </>
                  )}
                </button>
                {elapsedSeconds > 0 && (
                  <>
                    <button
                      type="button"
                      data-testid="daily-focus-timer-save"
                      onClick={handleSaveTimerSession}
                      className="px-2 py-0.5 text-xs font-semibold text-white bg-[#059669] hover:bg-emerald-700 rounded transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Log {Math.max(1, Math.round(elapsedSeconds / 60))}m
                    </button>
                    <button
                      type="button"
                      onClick={handleResetTimer}
                      aria-label="Reset focus timer"
                      title="Reset focus timer"
                      className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {status.remainingMinutes > 0 ? (
                <button
                  type="button"
                  data-testid="complete-remaining-goal-btn"
                  onClick={() => onLogStudyMinutes(status.remainingMinutes)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Complete Target (+{status.remainingMinutes}m)
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="celebrate-daily-goal-btn"
                  onClick={handleCelebrateGoal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  Celebrate Goal
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Clean 7-Day Daily Study Minutes Bar Chart */}
        <div className="lg:col-span-5 lg:border-l lg:border-slate-100 dark:lg:border-slate-800 lg:pl-6 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                7-Day Study Time Rhythm
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums font-semibold text-[#059669] dark:text-emerald-400">
                  {status.daysGoalMetInLast7}/7
                </span>{' '}
                targets hit <span aria-hidden="true">·</span>{' '}
                <span className="font-mono tabular-nums">
                  {status.totalMinutesLast7} min
                </span>{' '}
                total
              </p>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
              Goal: {status.targetMinutes}m
            </span>
          </div>

          <div
            data-testid="daily-study-7day-chart"
            className="relative pt-3 pb-1"
          >
            {/* Dashed 100% Target Reference Line */}
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 top-3 border-t border-dashed border-slate-300 dark:border-slate-700 pointer-events-none"
            />

            <div className="grid grid-cols-7 gap-2 items-end h-24">
              {status.last7Days.map((day) => {
                const heightPercent =
                  day.minutes === 0 ? 6 : Math.max(14, Math.min(100, day.percent));
                const barLabel = `${day.shortWeekday} ${day.dayNumber}: ${day.minutes} of ${day.targetMinutes} minutes (${day.percent}%)`;
                return (
                  <div
                    key={day.dateKey}
                    title={barLabel}
                    aria-label={barLabel}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400 leading-none">
                      {day.minutes > 0 ? `${day.minutes}m` : '–'}
                    </span>
                    <div className="w-full max-w-[28px] flex-1 flex items-end bg-slate-100/80 dark:bg-slate-800/70 rounded-md overflow-hidden">
                      <div
                        className={`w-full rounded-t-sm transition-all duration-200 ${
                          day.goalMet
                            ? 'bg-[#059669] dark:bg-emerald-400'
                            : day.isToday && day.minutes > 0
                              ? 'bg-[#0284C7] dark:bg-sky-400'
                              : day.minutes > 0
                                ? 'bg-sky-400/80 dark:bg-sky-500/70'
                                : 'bg-slate-200 dark:bg-slate-700/70'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] leading-none ${
                        day.isToday
                          ? 'font-semibold text-[#0284C7] dark:text-sky-400'
                          : 'font-medium text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {day.isToday ? 'Today' : day.shortWeekday.slice(0, 2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Completing chapters, passing quizzes, finishing timetable slots, or using the focus timer
            automatically adds minutes toward your daily goal.
          </p>
        </div>
      </div>
    </section>
  );
};
