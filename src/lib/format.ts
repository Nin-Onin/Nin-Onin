/** Shared by pages, client scripts and the server. No Node or browser APIs. */

export const peso = (n: number) => '₱' + n.toLocaleString('en-PH');

const TZ = 'Asia/Manila';

/** Today's date in Manila as YYYY-MM-DD (the format of <input type="date">). */
export function manilaToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Adds days to a YYYY-MM-DD date, returning YYYY-MM-DD. */
export function addDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The next working day in Manila (Mon–Fri) by which I promise a written reply. */
export function replyBy(now = new Date()): string {
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(now);
  const add = ({ Fri: 3, Sat: 2 } as Record<string, number>)[weekday] ?? 1;
  const day = new Date(now.getTime() + add * 864e5);
  const label = new Intl.DateTimeFormat('en-PH', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(day);
  return `${label}, 6:00 PM PHT`;
}
