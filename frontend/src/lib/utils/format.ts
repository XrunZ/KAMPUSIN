const JAKARTA = "Asia/Jakarta";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: JAKARTA,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: JAKARTA,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: JAKARTA,
  hour: "2-digit",
  minute: "2-digit",
});

/** Jam saja, mis. "16.30 WIB". */
export function formatTime(value?: string | Date | null): string {
  if (!value) return "";
  return `${timeFormatter.format(new Date(value))} WIB`;
}

export function formatDate(value?: string | null): string {
  if (!value) return "Belum ditentukan";
  return dateFormatter.format(new Date(value));
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "Belum ditentukan";
  return `${dateTimeFormatter.format(new Date(value))} WIB`;
}

/** Nilai untuk input datetime-local (waktu lokal Asia/Jakarta). */
export function toDateTimeInput(value?: string | null): string {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: JAKARTA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
  return parts.replace(" ", "T");
}

export type DeadlineState = {
  label: string;
  tone: "neutral" | "warning" | "danger" | "done";
};

/** Status deadline selalu disertai teks dan dihitung berbasis selisih hari kalender resmi. */
export function describeDeadline(value?: string | null): DeadlineState | null {
  if (!value) return null;
  const target = new Date(value);
  if (isNaN(target.getTime())) return null;

  const now = new Date();
  // Normalisasi ke awal hari (midnight) zona lokal Asia/Jakarta agar konsisten dengan tanggal kalender
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffDays = Math.round((targetDate.getTime() - nowDate.getTime()) / 86_400_000);

  if (target.getTime() < now.getTime()) {
    return { label: "Sudah ditutup", tone: "done" };
  }
  if (diffDays === 0) return { label: "Hari ini terakhir", tone: "danger" };
  if (diffDays === 1) return { label: "1 hari lagi", tone: "danger" };
  if (diffDays <= 7) return { label: `${diffDays} hari lagi`, tone: "warning" };
  return { label: `${diffDays} hari lagi`, tone: "neutral" };
}
