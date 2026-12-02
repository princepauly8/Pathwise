import { formatLocalDateKey as toLocalDateKey } from './learningPath';

export const MAX_DAILY_STUDY_LOG_DAYS = 90;
export const MAX_MINUTES_PER_DAY = 600;

export type DailyGoalStage =
  | 'not_started'
  | 'warming_up'
  | 'halfway'
  | 'almost_there'
  | 'goal_reached';

export interface DailyStudyBar {
  dateKey: string;
  shortWeekday: string;
  dayNumber: number;
  minutes: number;
  targetMinutes: number;
  percent: number;
  goalMet: boolean;
  isToday: boolean;
}

export interface DailyStudyGoalStatus {
  todayKey: string;
  minutesStudied: number;
  targetMinutes: number;
  remainingMinutes: number;
  extraMinutes: number;
  percentComplete: number;
  stage: DailyGoalStage;
  statusLabel: string;
  encouragementHeadline: string;
  encouragementTip: string;
  last7Days: DailyStudyBar[];
  daysGoalMetInLast7: number;
  totalMinutesLast7: number;
}

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function sanitizeDailyStudyLog(
  raw: Record<string, number> | undefined | null
): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};

  const entries: Array<[string, number]> = [];
  for (const [key, value] of Object.entries(raw)) {
    const cleanKey = String(key).trim();
    if (!DATE_KEY_PATTERN.test(cleanKey)) continue;
    const numeric = Math.round(Number(value));
    if (!Number.isFinite(numeric) || numeric < 0) continue;
    entries.push([cleanKey, Math.min(MAX_MINUTES_PER_DAY, numeric)]);
  }

  entries.sort(([a], [b]) => a.localeCompare(b));
  const bounded = entries.slice(-MAX_DAILY_STUDY_LOG_DAYS);
  const result: Record<string, number> = {};
  for (const [k, v] of bounded) {
    result[k] = v;
  }
  return result;
}

export function addDailyStudyMinutes(
  existingLog: Record<string, number> | undefined | null,
  minutesToAdd: number,
  today: Date = new Date()
): Record<string, number> {
  const clean = sanitizeDailyStudyLog(existingLog);
  const add = Math.round(Number(minutesToAdd));
  if (!Number.isFinite(add) || add <= 0) return clean;

  const todayKey = toLocalDateKey(today);
  const current = clean[todayKey] ?? 0;
  clean[todayKey] = Math.min(MAX_MINUTES_PER_DAY, current + add);
  return sanitizeDailyStudyLog(clean);
}

export function getMinutesForDate(
  dailyStudyLog: Record<string, number> | undefined | null,
  completedDates: string[] | undefined | null,
  targetMinutes: number,
  dateKey: string
): number {
  const safeTarget = Math.max(5, Math.round(Number(targetMinutes) || 45));
  const cleanLog = sanitizeDailyStudyLog(dailyStudyLog);
  const logged = cleanLog[dateKey];
  if (typeof logged === 'number' && logged > 0) {
    return logged;
  }
  // Backward compatibility: if the day was marked completed via streak log before granular minutes existed
  if (Array.isArray(completedDates) && completedDates.includes(dateKey)) {
    return safeTarget;
  }
  return 0;
}

export function computeDailyStudyGoalStatus(params: {
  dailyStudyLog?: Record<string, number>;
  completedDates?: string[];
  targetMinutes: number;
  studentName?: string;
  currentStreak?: number;
  today?: Date;
}): DailyStudyGoalStatus {
  const today = params.today ?? new Date();
  const todayKey = toLocalDateKey(today);
  const targetMinutes = Math.max(5, Math.round(Number(params.targetMinutes) || 45));
  const firstName = (params.studentName || '').trim().split(/\s+/)[0] || 'Scholar';
  const currentStreak = Math.max(0, Math.round(Number(params.currentStreak) || 0));

  const minutesStudied = getMinutesForDate(
    params.dailyStudyLog,
    params.completedDates,
    targetMinutes,
    todayKey
  );

  const remainingMinutes = Math.max(0, targetMinutes - minutesStudied);
  const extraMinutes = Math.max(0, minutesStudied - targetMinutes);
  const percentComplete = Math.min(100, Math.round((minutesStudied / targetMinutes) * 100));

  let stage: DailyGoalStage;
  let statusLabel: string;
  let encouragementHeadline: string;
  let encouragementTip: string;

  if (minutesStudied >= targetMinutes) {
    stage = 'goal_reached';
    statusLabel = extraMinutes > 0 ? `Goal Hit (+${extraMinutes}m bonus)` : 'Daily Goal Hit';
    encouragementHeadline =
      extraMinutes > 0
        ? `Outstanding work, ${firstName} — ${extraMinutes} bonus minutes beyond your target!`
        : currentStreak >= 3
          ? `Target reached, ${firstName}! Your ${currentStreak}-day study streak is going strong.`
          : `Daily target completed, ${firstName}! Great consistency today.`;
    encouragementTip =
      'Lock in what you learned with a quick 5-minute Short Notes scan or a 1-4-7 revision check.';
  } else if (percentComplete >= 75) {
    stage = 'almost_there';
    statusLabel = 'Almost There';
    encouragementHeadline = `So close, ${firstName} — just ${remainingMinutes} ${
      remainingMinutes === 1 ? 'minute' : 'minutes'
    } left to hit today’s goal!`;
    encouragementTip =
      remainingMinutes <= 10
        ? 'One short revision burst or quick quiz will take you across the finish line.'
        : 'Start a quick focus block right now to seal today’s daily target.';
  } else if (percentComplete >= 45) {
    stage = 'halfway';
    statusLabel = 'Halfway There';
    encouragementHeadline = `Halfway done! ${remainingMinutes} min remaining to reach your ${targetMinutes}-min target.`;
    encouragementTip =
      'Keep your momentum going—finish one chapter concept or practice set next.';
  } else if (minutesStudied > 0) {
    stage = 'warming_up';
    statusLabel = 'In Progress';
    encouragementHeadline = `Great start, ${firstName}! ${minutesStudied} min logged — ${remainingMinutes} min to go.`;
    encouragementTip =
      'Try a focused 15-minute sprint with the built-in timer to jump past halfway.';
  } else {
    stage = 'not_started';
    statusLabel = 'Ready to Start';
    encouragementHeadline =
      currentStreak > 0
        ? `Protect your ${currentStreak}-day streak — aim for ${targetMinutes} min today.`
        : `Ready for today’s ${targetMinutes}-minute target, ${firstName}?`;
    encouragementTip =
      'Start with just 10 focused minutes on your active chapter—starting is the hardest part.';
  }

  const last7Days: DailyStudyBar[] = [];
  const baseMidday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0);
  let daysGoalMetInLast7 = 0;
  let totalMinutesLast7 = 0;

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(baseMidday);
    d.setDate(baseMidday.getDate() - offset);
    const key = toLocalDateKey(d);
    const mins = getMinutesForDate(
      params.dailyStudyLog,
      params.completedDates,
      targetMinutes,
      key
    );
    const goalMet = mins >= targetMinutes;
    if (goalMet) daysGoalMetInLast7 += 1;
    totalMinutesLast7 += mins;

    last7Days.push({
      dateKey: key,
      shortWeekday: SHORT_WEEKDAYS[d.getDay()],
      dayNumber: d.getDate(),
      minutes: mins,
      targetMinutes,
      percent: Math.min(100, Math.round((mins / targetMinutes) * 100)),
      goalMet,
      isToday: offset === 0,
    });
  }

  return {
    todayKey,
    minutesStudied,
    targetMinutes,
    remainingMinutes,
    extraMinutes,
    percentComplete,
    stage,
    statusLabel,
    encouragementHeadline,
    encouragementTip,
    last7Days,
    daysGoalMetInLast7,
    totalMinutesLast7,
  };
}
