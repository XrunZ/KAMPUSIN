/** Util kalender pengingat: tanggal, grid bulanan, dan agregasi tenggat. */

export type ReminderEvent = {
  id: string;
  title: string;
  categoryCode: string;
  categoryName: string;
  deadline: Date;
  href: string;
};

/** Kunci stabil per hari (zona lokal browser). */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

/** Baris mingguan Senin-pertama; sel kosong bernilai null. */
export function monthGrid(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (Date | null)[] = Array(offset).fill(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

/** Kelompokkan event per hari untuk penanda kalender. */
export function eventsByDay(events: ReminderEvent[]): Map<string, ReminderEvent[]> {
  const map = new Map<string, ReminderEvent[]>();
  for (const ev of events) {
    const key = dayKey(ev.deadline);
    map.set(key, [...(map.get(key) ?? []), ev]);
  }
  return map;
}

/** Urutkan event dari tenggat paling dekat. */
export function sortByDeadline(events: ReminderEvent[]): ReminderEvent[] {
  return [...events].sort((a, b) => a.deadline.getTime() - b.deadline.getTime());
}
