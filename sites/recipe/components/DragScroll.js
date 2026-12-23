'use client';
import { useEffect } from 'react';

/**
 * Kitchen touchscreen fallback: some Pi/Chromium setups report touch drags
 * as mouse drags, so the page neither selects nor scrolls. This turns a
 * drag anywhere on the page (except form controls) into a scroll, and
 * swallows the click that would otherwise fire when the finger lifts.
 */
export default function DragScroll() {
  useEffect(() => {
    let startY = null;
    let startScroll = 0;
    let dragged = false;

    function onDown(e) {
      dragged = false; // a leftover drag must never swallow the next tap (e.g. Tree button)
      if (e.target.closest('input, textarea, select, button, a, .tree-panel')) return;
      startY = e.clientY;
      startScroll = window.scrollY;
    }
    function onMove(e) {
      if (startY === null) return;
      const dy = e.clientY - startY;
      if (Math.abs(dy) > 6) dragged = true;
      if (dragged) window.scrollTo(0, startScroll - dy);
    }
    function onUp() { startY = null; }
    function onClick(e) {
      if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
    }

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('click', onClick, true);
    };
  }, []);
  return null;
}
