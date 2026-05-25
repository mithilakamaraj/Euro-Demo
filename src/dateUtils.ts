export const toISODate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const fromISODate = (iso: string): Date => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const shiftDays = (iso: string, delta: number): string => {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + delta);
  return toISODate(d);
};

export const todayISO = (): string => toISODate(new Date());

export const formatLong = (iso: string): string => {
  const d = fromISODate(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};
