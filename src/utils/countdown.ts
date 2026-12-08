export interface CountdownResult {
  status: "upcoming" | "today" | "passed";
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function getZonedParts(date: Date, timeZone: string): DateParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const lookup = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    year: lookup("year"),
    month: lookup("month"),
    day: lookup("day"),
    hour: lookup("hour") % 24,
    minute: lookup("minute"),
    second: lookup("second"),
  };
}

/**
 * Calculates birthday countdown strictly in the target birthday timezone (e.g. "Asia/Kolkata")
 * so the greeting & countdown match Prachi's local birthday regardless of browser timezone.
 */
export function calculateBirthdayCountdown(
  birthdayIso: string,
  timeZone = "Asia/Kolkata",
  now: Date = new Date()
): CountdownResult {
  // Parse YYYY-MM-DDTHH:mm:ss wall-clock components from birthday string
  const match = birthdayIso.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2}))?/
  );
  if (!match) {
    return { status: "upcoming", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const targetYear = Number(match[1]);
  const targetMonth = Number(match[2]);
  const targetDay = Number(match[3]);
  const targetHour = Number(match[4] ?? 0);
  const targetMinute = Number(match[5] ?? 0);
  const targetSecond = Number(match[6] ?? 0);

  let nowParts: DateParts;
  try {
    nowParts = getZonedParts(now, timeZone);
  } catch {
    // Fallback to UTC if invalid timezone string supplied in custom editor
    nowParts = getZonedParts(now, "UTC");
  }

  if (
    nowParts.year === targetYear &&
    nowParts.month === targetMonth &&
    nowParts.day === targetDay
  ) {
    return { status: "today", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  // Compare wall-clock timestamps as UTC epochs in the same reference frame
  const nowPseudoUtc = Date.UTC(
    nowParts.year,
    nowParts.month - 1,
    nowParts.day,
    nowParts.hour,
    nowParts.minute,
    nowParts.second
  );
  const targetPseudoUtc = Date.UTC(
    targetYear,
    targetMonth - 1,
    targetDay,
    targetHour,
    targetMinute,
    targetSecond
  );

  const diffMs = targetPseudoUtc - nowPseudoUtc;
  if (diffMs <= 0) {
    return { status: "passed", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { status: "upcoming", days, hours, minutes, seconds };
}
