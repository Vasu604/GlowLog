import { BreakoutLog } from '../models/BreakoutLog';
import { HabitLog } from '../models/HabitLog';
import { SkinScan } from '../models/SkinScan';

export interface Insight {
  id: string;
  text: string;
}

const MIN_HABIT_DAYS = 14;
const MIN_BREAKOUT_DAYS = 30;

export async function computeInsights(userId: string): Promise<{ insights: Insight[]; sampleSize: number }> {
  const [habits, scans, breakouts] = await Promise.all([
    HabitLog.find({ userId }).sort({ date: 1 }).lean(),
    SkinScan.find({ userId }).sort({ createdAt: 1 }).lean(),
    BreakoutLog.find({ userId }).sort({ date: 1 }).lean(),
  ]);

  const scoreByDate = new Map<string, number>();
  for (const scan of scans) {
    const date = scan.createdAt.toISOString().slice(0, 10);
    scoreByDate.set(date, scan.scores.overall);
  }

  const paired = habits
    .map((habit) => ({ habit, score: scoreByDate.get(habit.date) }))
    .filter((row): row is { habit: (typeof habits)[number]; score: number } => row.score !== undefined);

  if (paired.length < MIN_HABIT_DAYS) {
    return {
      sampleSize: paired.length,
      insights: [
        {
          id: 'need-more-data',
          text: `Log habits and scans for at least ${MIN_HABIT_DAYS} days to unlock correlation insights.`,
        },
      ],
    };
  }

  const insights: Insight[] = [];
  const sleptWell = paired.filter((row) => row.habit.sleepHours >= 7);
  const sleptLess = paired.filter((row) => row.habit.sleepHours < 7);
  if (sleptWell.length >= 3 && sleptLess.length >= 3) {
    const avg = (rows: typeof paired) => rows.reduce((sum, row) => sum + row.score, 0) / rows.length;
    if (avg(sleptWell) > avg(sleptLess)) {
      insights.push({
        id: 'sleep-7h',
        text: 'Skin score is higher on days you sleep 7h+.',
      });
    }
  }

  const hydrated = paired.filter((row) => row.habit.waterGlasses >= 6);
  const lessWater = paired.filter((row) => row.habit.waterGlasses < 6);
  if (hydrated.length >= 3 && lessWater.length >= 3) {
    const avg = (rows: typeof paired) => rows.reduce((sum, row) => sum + row.score, 0) / rows.length;
    if (avg(hydrated) > avg(lessWater)) {
      insights.push({
        id: 'water-6',
        text: 'Skin score is higher on days you logged 6+ glasses of water.',
      });
    }
  }

  if (breakouts.length >= MIN_BREAKOUT_DAYS) {
    const withSleep = breakouts.filter((entry) => entry.triggers.includes('poor-sleep'));
    const pct = Math.round((withSleep.length / breakouts.length) * 100);
    if (pct >= 40) {
      insights.push({
        id: 'breakout-sleep-pattern',
        text: `Breakouts follow poor sleep ${pct}% of the time`,
      });
    }
  }

  if (insights.length === 0) {
    insights.push({
      id: 'keep-logging',
      text: 'Keep logging. No strong habit correlation yet.',
    });
  }

  return { insights, sampleSize: paired.length };
}
