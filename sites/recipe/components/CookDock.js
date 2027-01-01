'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  loadCookSessions, saveCookSessions, beepAndVibrate,
  COOK_SESSIONS_KEY, COOK_SESSIONS_EVENT,
} from '../lib/cook-sessions.js';

/** Icons for every started cooking recipe, stacked bottom-to-up above
 *  the Tree button (first started = lowest, right above Tree).
 *  Rendered by TreePanel inside the same fixed corner stack, so the
 *  icons sit above Tree on recipe pages and in the same corner
 *  everywhere else. Click an icon to return to that recipe's exact
 *  cook step. A timer expiring while you are elsewhere makes its
 *  icon blink (plus beep/vibrate) until you open it. */
export default function CookDock() {
  const [sessions, setSessions] = useState([]);
  const pathname = usePathname();

  useEffect(() => {
    const refresh = () => setSessions(loadCookSessions());
    refresh();
    window.addEventListener(COOK_SESSIONS_EVENT, refresh);
    const onStorage = (e) => { if (e.key === COOK_SESSIONS_KEY) refresh(); };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(COOK_SESSIONS_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Watch timers from every page: expiry while away -> alert + blink.
  useEffect(() => {
    if (!sessions.some((s) => (s.timers || []).some((t) => !t.paused && !t.alerted))) {
      return undefined;
    }
    const id = setInterval(() => {
      const now = Date.now();
      const list = loadCookSessions();
      let changed = false;
      let shouldBeep = false;
      for (const s of list) {
        for (const t of s.timers || []) {
          if (!t.paused && !t.alerted && t.endsAt <= now) {
            t.alerted = true;
            changed = true;
            // On that recipe's cook page, CookMode itself beeps and
            // shows the finished timer — don't double-beep or blink.
            if (pathname !== `/cook/${s.id}`) {
              s.timerAlert = true;
              shouldBeep = true;
            }
          }
        }
      }
      if (changed) saveCookSessions(list);
      if (shouldBeep) beepAndVibrate();
    }, 500);
    return () => clearInterval(id);
  }, [sessions, pathname]);

  if (!sessions.length) return null;

  return (
    <div className="cook-dock" aria-label="Recipes you are cooking">
      {sessions.map((s) => (
        <a
          key={s.id}
          href={`/cook/${s.id}`}
          className={`cook-dock-icon${s.timerAlert ? ' timer-alert' : ''}`}
          title={`${s.name} — back to step ${(s.step ?? 0) + 1}`}
          aria-label={`Back to cooking ${s.name}${s.timerAlert ? ' — timer finished' : ''}`}
        >
          {s.photo
            ? <img src={s.photo} alt="" />
            : <span className="cook-dock-initial">{(s.name || '?').trim().charAt(0).toUpperCase()}</span>}
          {s.timerAlert && <span className="cook-dock-badge" aria-hidden="true">!</span>}
        </a>
      ))}
    </div>
  );
}
