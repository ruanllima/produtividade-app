// utils/goals.js
import { getPreviousWeekKey } from './dateUtils';

export function calculateRealizedHours(blocks, taskId) {
  return blocks
    .filter((b) => b.taskId === taskId)
    .reduce((sum, b) => sum + b.duration, 0);
}

// Calcula o déficit acumulado que "entra" numa semana, simulando
// semana a semana desde a mais antiga semana contígua com dados salvos.
export function computeCarriedDeficit(weekKey, taskId, weeklyGoalHours, weekPlans) {
  if (!weeklyGoalHours) return 0;

  const priorWeeksOldestFirst = [];
  let cursor = getPreviousWeekKey(weekKey);
  while (weekPlans[cursor]) {
    priorWeeksOldestFirst.unshift(cursor);
    cursor = getPreviousWeekKey(cursor);
  }

  let runningDeficit = 0;
  for (const wk of priorWeeksOldestFirst) {
    const blocks = weekPlans[wk].blocks || [];
    const goalTotal = weeklyGoalHours + runningDeficit;
    const realized = calculateRealizedHours(blocks, taskId);
    runningDeficit = Math.max(0, goalTotal - realized);
  }
  return runningDeficit;
}

export function formatHours(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}