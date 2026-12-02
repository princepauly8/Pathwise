import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDailyStudyMinutes,
  computeDailyStudyGoalStatus,
  sanitizeDailyStudyLog,
} from './dailyStudyGoal';

const FIXED_TODAY = new Date(2026, 11, 1, 12, 0, 0); // 2026-12-01

test('computeDailyStudyGoalStatus returns not_started state and motivating prompt at 0 minutes', () => {
  const status = computeDailyStudyGoalStatus({
    dailyStudyLog: {},
    completedDates: [],
    targetMinutes: 45,
    studentName: 'Aarav Sharma',
    currentStreak: 4,
    today: FIXED_TODAY,
  });

  assert.equal(status.todayKey, '2026-12-01');
  assert.equal(status.minutesStudied, 0);
  assert.equal(status.remainingMinutes, 45);
  assert.equal(status.percentComplete, 0);
  assert.equal(status.stage, 'not_started');
  assert.equal(status.statusLabel, 'Ready to Start');
  assert.match(status.encouragementHeadline, /4-day streak/i);
  assert.equal(status.last7Days.length, 7);
  assert.equal(status.last7Days[6].isToday, true);
});

test('computeDailyStudyGoalStatus transitions cleanly across warming_up, halfway, almost_there, and goal_reached', () => {
  const warming = computeDailyStudyGoalStatus({
    dailyStudyLog: { '2026-12-01': 10 },
    targetMinutes: 45,
    studentName: 'Meera',
    today: FIXED_TODAY,
  });
  assert.equal(warming.stage, 'warming_up');
  assert.equal(warming.remainingMinutes, 35);
  assert.equal(warming.percentComplete, 22);

  const halfway = computeDailyStudyGoalStatus({
    dailyStudyLog: { '2026-12-01': 25 },
    targetMinutes: 45,
    studentName: 'Meera',
    today: FIXED_TODAY,
  });
  assert.equal(halfway.stage, 'halfway');
  assert.equal(halfway.remainingMinutes, 20);

  const almost = computeDailyStudyGoalStatus({
    dailyStudyLog: { '2026-12-01': 36 },
    targetMinutes: 45,
    studentName: 'Meera',
    today: FIXED_TODAY,
  });
  assert.equal(almost.stage, 'almost_there');
  assert.equal(almost.remainingMinutes, 9);
  assert.match(almost.encouragementHeadline, /9 minutes left/i);

  const hit = computeDailyStudyGoalStatus({
    dailyStudyLog: { '2026-12-01': 55 },
    targetMinutes: 45,
    studentName: 'Meera',
    today: FIXED_TODAY,
  });
  assert.equal(hit.stage, 'goal_reached');
  assert.equal(hit.percentComplete, 100);
  assert.equal(hit.remainingMinutes, 0);
  assert.equal(hit.extraMinutes, 10);
  assert.match(hit.statusLabel, /\+10m bonus/);
});

test('computeDailyStudyGoalStatus falls back cleanly to completedDates when dailyStudyLog has no entry', () => {
  const status = computeDailyStudyGoalStatus({
    dailyStudyLog: {},
    completedDates: ['2026-11-30', '2026-12-01'],
    targetMinutes: 45,
    studentName: 'Aarav',
    today: FIXED_TODAY,
  });

  assert.equal(status.minutesStudied, 45);
  assert.equal(status.stage, 'goal_reached');
  assert.equal(status.daysGoalMetInLast7, 2);
  assert.equal(status.totalMinutesLast7, 90);
});

test('addDailyStudyMinutes accumulates minutes, clamps at 600, and prunes to 90 recent dates', () => {
  const step1 = addDailyStudyMinutes({}, 15, FIXED_TODAY);
  assert.equal(step1['2026-12-01'], 15);

  const step2 = addDailyStudyMinutes(step1, 30, FIXED_TODAY);
  assert.equal(step2['2026-12-01'], 45);

  const clamped = addDailyStudyMinutes(step2, 999, FIXED_TODAY);
  assert.equal(clamped['2026-12-01'], 600);

  const huge: Record<string, number> = { bad_key: 50 };
  for (let i = 0; i < 120; i += 1) {
    const d = new Date(2026, 0, 1 + i, 12, 0, 0);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    huge[`${yyyy}-${mm}-${dd}`] = 25;
  }
  const sanitized = sanitizeDailyStudyLog(huge);
  assert.equal(Object.keys(sanitized).length, 90);
  assert.equal(sanitized['bad_key'], undefined);
});
