export interface DateRange {
  start: Date;
  end: Date;
}

export function getTodayRange(now = new Date()): DateRange {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return { start, end: now };
}

export function getYesterdayRange(now = new Date()): DateRange {
  const end = new Date(now);
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - 1);
  return { start, end };
}

export function getThisWeekRange(now = new Date()): DateRange {
  const start = new Date(now);
  const day = start.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - diffToMonday);
  start.setHours(0, 0, 0, 0);
  return { start, end: now };
}

export function getLastWeekRange(now = new Date()): DateRange {
  const { start: thisMonday } = getThisWeekRange(now);
  const end = new Date(thisMonday);
  const start = new Date(thisMonday);
  start.setDate(start.getDate() - 7);
  return { start, end };
}

export function getLast7DaysRange(now = new Date()): DateRange {
  const start = new Date(now);
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  return { start, end: now };
}
