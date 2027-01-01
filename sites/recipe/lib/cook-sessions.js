// Cooking sessions, kept on this device (localStorage).
// A session starts when Cook mode opens and stays until the cook taps
// "Close this recipe" — finishing the steps does NOT close it.
// Timers store wall-clock end timestamps, so navigating away (or
// reloading) never cancels them: remaining time is always endsAt - now.
export const COOK_SESSIONS_KEY = 'cook-sessions-v1';
export const COOK_SESSIONS_EVENT = 'cook-sessions-changed';

export function loadCookSessions() {
  try {
    const list = JSON.parse(localStorage.getItem(COOK_SESSIONS_KEY) || '[]');
    return Array.isArray(list) ? list.filter((s) => s && s.id != null) : [];
  } catch {
    return [];
  }
}

export function saveCookSessions(list) {
  try {
    localStorage.setItem(COOK_SESSIONS_KEY, JSON.stringify(list));
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(COOK_SESSIONS_EVENT));
  } catch {}
}

/** Insert or update a session, keeping its original place in the stack
 *  (first started sits lowest, right above the Tree button). */
export function upsertCookSession(session) {
  const list = loadCookSessions();
  const i = list.findIndex((s) => s.id === session.id);
  if (i >= 0) list[i] = { ...list[i], ...session };
  else list.push(session);
  saveCookSessions(list);
  return list;
}

export function removeCookSession(id) {
  saveCookSessions(loadCookSessions().filter((s) => s.id !== id));
}

export function getCookSession(id) {
  return loadCookSessions().find((s) => s.id === id) || null;
}

export function beepAndVibrate() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.25);
    });
  } catch {}
  try { navigator.vibrate?.([200, 100, 200, 100, 400]); } catch {}
}
