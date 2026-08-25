// utils/dateUtils.js
export const DAY_NAMES = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
  'Quinta-feira', 'Sexta-feira', 'Sábado',
];

export const DAY_NAMES_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', ];

export const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 7..23

export function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getPreviousWeekKey(weekKey) {
  const [y, m, d] = weekKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return formatDateKey(addDays(date, -7));
}

// Retorna as semanas (domingo a sábado) que tocam o mês/ano informado.
export function getWeeksOfMonth(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  let cursor = new Date(firstDay);
  cursor.setDate(cursor.getDate() - cursor.getDay()); // volta até o domingo

  const weeks = [];
  let weekNum = 1;
  while (cursor <= lastDay) {
    weeks.push({
      label: `Semana ${weekNum}`,
      weekKey: formatDateKey(cursor),
      startDate: new Date(cursor),
    });
    cursor = addDays(cursor, 7);
    weekNum += 1;
  }
  return weeks;
}