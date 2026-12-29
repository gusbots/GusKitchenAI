// Detect timer durations in step text so Cook mode can offer one-tap
// countdowns. Handles: "Bake 25 minutes", "rise 1 hour", "1 hour 30
// minutes", "rest 1/2 hour", "bake 50-60 minutes" (uses the longer end),
// "simmer 90 seconds", and explicit markers "[timer: 25 minutes]".
// Returns [{ label, seconds }] de-duplicated, longest first.

const UNIT_SECONDS = {
  second: 1, seconds: 1, sec: 1, secs: 1, s: 1,
  minute: 60, minutes: 60, min: 60, mins: 60, m: 60,
  hour: 3600, hours: 3600, hr: 3600, hrs: 3600, h: 3600,
};

function amount(text) {
  if (text.includes('/')) {
    const [a, b] = text.split('/').map(Number);
    return b ? a / b : NaN;
  }
  return Number(text);
}

export function parseTimers(stepText) {
  const text = String(stepText || '');
  const found = [];

  // Explicit markers first: [timer: 25 minutes] / [timer: 1h30m]
  for (const m of text.matchAll(/\[timer:\s*([^\]]+)\]/gi)) {
    const inner = m[1].trim();
    const compact = inner.match(/^(?:(\d+(?:\.\d+)?)\s*h)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:in)?)?\s*(?:(\d+(?:\.\d+)?)\s*s(?:ec)?)?$/i);
    if (compact && (compact[1] || compact[2] || compact[3])) {
      const seconds = Math.round((Number(compact[1] || 0) * 3600) + (Number(compact[2] || 0) * 60) + Number(compact[3] || 0));
      if (seconds > 0) found.push({ label: inner, seconds });
      continue;
    }
    found.push(...parseTimers(inner));
  }

  // Combined "1 hour 30 minutes" (also "1 hour and 30 minutes").
  const combined = /(\d+(?:\.\d+)?(?:\/\d+)?)\s*(?:hours?|hrs?|h)\b\s*(?:and\s*)?(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|m)\b/gi;
  const combinedSpans = [];
  for (const m of text.matchAll(combined)) {
    const seconds = Math.round(amount(m[1]) * 3600 + Number(m[2]) * 60);
    if (seconds > 0) {
      found.push({ label: m[0].trim(), seconds });
      combinedSpans.push([m.index, m.index + m[0].length]);
    }
  }

  // Single durations, including ranges "50-60 minutes" / "4-5 minutes"
  // (timer uses the longer end; label keeps the range as written).
  const single = /(\d+(?:\.\d+)?(?:\/\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/gi;
  for (const m of text.matchAll(single)) {
    if (combinedSpans.some(([a, b]) => m.index >= a && m.index < b)) continue;
    const unit = UNIT_SECONDS[m[3].toLowerCase()];
    const value = amount(m[2] || m[1]);
    const seconds = Math.round(value * unit);
    // Ignore implausible cooking timers (e.g. "350 degrees for 0 minutes").
    if (seconds >= 5 && seconds <= 24 * 3600) found.push({ label: m[0].trim(), seconds });
  }

  const seen = new Set();
  return found
    .filter((t) => (seen.has(t.seconds) ? false : seen.add(t.seconds)))
    .sort((a, b) => b.seconds - a.seconds);
}

export function formatCountdown(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}
