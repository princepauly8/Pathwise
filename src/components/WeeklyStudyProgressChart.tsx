import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CheckCircle2, Clock, Target } from 'lucide-react';
import type { StudentProfile } from '../types/study';
import { computeDailyStudyGoalStatus, type DailyStudyBar } from '../utils/dailyStudyGoal';

interface WeeklyStudyProgressChartProps {
  profile: StudentProfile;
}

interface ChartDatum extends DailyStudyBar {
  axisLabel: string;
}

function formatTotalDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
}

const StudyBarTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg px-3.5 py-2.5 text-xs space-y-1">
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold text-[#0F172A] dark:text-slate-100">
          {point.shortWeekday} {point.dayNumber}
          {point.isToday ? ' (Today)' : ''}
        </span>
        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
          {point.dateKey}
        </span>
      </div>
      <p className="font-mono text-sm font-bold text-[#0284C7] dark:text-sky-400 tabular-nums">
        {point.minutes} min logged
      </p>
      <p className="text-[11px] text-slate-600 dark:text-slate-300">
        {point.goalMet
          ? `Daily target hit (${point.targetMinutes}m goal)`
          : point.minutes > 0
            ? `${point.percent}% of ${point.targetMinutes}m daily target`
            : `No study minutes logged (${point.targetMinutes}m target)`}
      </p>
    </div>
  );
};

export const WeeklyStudyProgressChart: React.FC<WeeklyStudyProgressChartProps> = ({ profile }) => {
  const status = useMemo(
    () =>
      computeDailyStudyGoalStatus({
        dailyStudyLog: profile.dailyStudyLog,
        completedDates: profile.completedDates,
        targetMinutes: profile.dailyMinutes,
        studentName: profile.name,
      }),
    [profile.dailyStudyLog, profile.completedDates, profile.dailyMinutes, profile.name]
  );

  const chartData: ChartDatum[] = useMemo(
    () =>
      status.last7Days.map((day) => ({
        ...day,
        axisLabel: day.isToday ? 'Today' : `${day.shortWeekday} ${day.dayNumber}`,
      })),
    [status.last7Days]
  );

  const avgMinutesPerDay = Math.round(status.totalMinutesLast7 / 7);
  const maxMinutesInWeek = Math.max(
    status.targetMinutes,
    ...chartData.map((d) => d.minutes)
  );
  const yAxisMax = Math.ceil((maxMinutesInWeek + 10) / 15) * 15;

  return (
    <section
      aria-label="Weekly study progress bar chart"
      data-testid="revision-weekly-study-chart"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
    >
      {/* Header + Weekly KPI Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/80 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100 leading-tight">
              Weekly Study Progress (Last 7 Days)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Total study minutes logged per day against your{' '}
              <span className="font-mono font-semibold text-[#0F172A] dark:text-slate-200 tabular-nums">
                {status.targetMinutes}m/day
              </span>{' '}
              target.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 px-2.5 sm:px-3 py-2">
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">7-Day Total</span>
            </p>
            <p
              data-testid="weekly-chart-total-minutes"
              className="mt-0.5 font-mono text-xs sm:text-base font-bold text-[#0F172A] dark:text-slate-100 tabular-nums truncate"
            >
              {status.totalMinutesLast7}m{' '}
              <span className="hidden sm:inline text-[11px] font-normal text-slate-500 dark:text-slate-400">
                ({formatTotalDuration(status.totalMinutesLast7)})
              </span>
            </p>
          </div>

          <div className="min-w-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 px-2.5 sm:px-3 py-2">
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Target className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">Daily Avg</span>
            </p>
            <p className="mt-0.5 font-mono text-xs sm:text-base font-bold text-[#0284C7] dark:text-sky-400 tabular-nums truncate">
              {avgMinutesPerDay}m/day
            </p>
          </div>

          <div className="min-w-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 px-2.5 sm:px-3 py-2">
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span className="truncate">Goals Hit</span>
            </p>
            <p className="mt-0.5 font-mono text-xs sm:text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums truncate">
              {status.daysGoalMetInLast7}/7 days
            </p>
          </div>
        </div>
      </div>

      {/* Recharts Bar Chart */}
      <div className="w-full h-60" data-testid="recharts-weekly-bar-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 14, right: 16, left: -12, bottom: 4 }}
            barCategoryGap="24%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#94A3B8"
              strokeOpacity={0.22}
            />
            <XAxis
              dataKey="axisLabel"
              tickLine={false}
              axisLine={{ stroke: '#94A3B8', strokeOpacity: 0.3 }}
              tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
            />
            <YAxis
              domain={[0, yAxisMax]}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748B', fontSize: 11 }}
              tickFormatter={(value: number) => `${value}m`}
            />
            <Tooltip
              content={<StudyBarTooltip />}
              cursor={{ fill: 'rgba(2, 132, 199, 0.08)' }}
            />
            <ReferenceLine
              y={status.targetMinutes}
              stroke="#D97706"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: `${status.targetMinutes}m goal`,
                position: 'insideTopRight',
                fill: '#D97706',
                fontSize: 11,
                fontWeight: 600,
              }}
            />
            <Bar
              dataKey="minutes"
              name="Study Minutes"
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
              minPointSize={3}
              isAnimationActive={false}
            >
              {chartData.map((entry) => {
                const fill = entry.goalMet
                  ? '#059669'
                  : entry.isToday
                    ? '#0284C7'
                    : entry.minutes > 0
                      ? '#38BDF8'
                      : '#CBD5E1';
                return <Cell key={entry.dateKey} fill={fill} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Compact Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#059669] inline-block" aria-hidden="true" />
            <span>Target Hit ({status.targetMinutes}m+)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#0284C7] inline-block" aria-hidden="true" />
            <span>Today (In Progress)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#38BDF8] inline-block" aria-hidden="true" />
            <span>Logged Below Target</span>
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-amber-700 dark:text-amber-400">
          <span className="w-4 border-t-2 border-dashed border-[#D97706] inline-block" aria-hidden="true" />
          <span>Daily Target Line ({status.targetMinutes}m)</span>
        </span>
      </div>
    </section>
  );
};
