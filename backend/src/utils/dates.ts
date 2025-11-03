export function monthRange(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
  const end = new Date(y, m, 0, 23, 59, 59, 999);
  return { start, end };
}

export function weekKey(d: Date) {
  const tmp = new Date(d.getTime());
  tmp.setHours(0,0,0,0);
  const day = tmp.getDay();
  const diff = (day + 6) % 7;
  const monday = new Date(tmp);
  monday.setDate(tmp.getDate() - diff);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2,"0");
  const dd = String(monday.getDate()).padStart(2,"0");
  return `${y}-${m}-${dd}`;
}
