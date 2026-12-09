import { useEffect, useRef } from 'react';
import {
  ASSISTANT_SECTIONS,
  EXPLAIN_SECONDS,
  MAX_AUDIO_SECONDS,
} from '../../data/assistantScripts';
import { scrollToSection } from '../../lib/scrollCore';

/**
 * Voice guide for the site (no 3D / no WebGL).
 *
 * - Adds one small "i" info button to every section listed in assistantScripts.ts.
 * - Click "i": the page scrolls to that section and the recording plays.
 *   Click again to stop.
 * - When the Home page opens, the Hero recording starts by itself. Browsers can
 *   block sound before the visitor has touched the page; then it starts on the
 *   very first click / tap / key press.
 * - Voice: /audio/<id>.mp3 plays to its end; if missing, the browser voice reads
 *   the script.
 *
 * The old floating 3D brand model (three.js + GLB) was removed sitewide, so this
 * component no longer creates a canvas, a renderer or an animation loop.
 */

const WORDS_PER_SEC = 2.6;
const STYLE_ID = 'awgzo-assistant-style';

const CSS = `
.awgzo-assist-btn{
  position:absolute;top:96px;right:14px;z-index:30;
  width:30px;height:30px;border-radius:9999px;
  display:grid;place-items:center;cursor:pointer;
  border:1px solid rgba(232,109,34,.55);
  background:rgba(16,25,31,.72);color:#e86d22;
  font:italic 700 15px/1 Georgia,'Times New Roman',serif;
  -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
  transition:background .2s,color .2s,transform .2s,box-shadow .2s;
}
.awgzo-assist-btn:hover{transform:scale(1.08);background:rgba(232,109,34,.18)}
.awgzo-assist-btn:focus-visible{outline:2px solid #ee8a52;outline-offset:2px}
.awgzo-assist-btn[aria-pressed="true"]{
  background:#e86d22;color:#10191f;
  box-shadow:0 0 0 4px rgba(232,109,34,.25);
}
.awgzo-assist-btn--card{top:10px;right:10px;width:26px;height:26px;font-size:13px}
.awgzo-assist-btn--br{top:auto;bottom:16px;right:16px}
@media (max-width:640px){
  .awgzo-assist-btn:not(.awgzo-assist-btn--card){top:84px;right:10px;width:28px;height:28px}
}
`;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function SirAssistant({
  ready = true,
  autoVoice = true,
}: {
  ready?: boolean;
  autoVoice?: boolean;
}) {
  const readyRef = useRef(ready);
  const autoRef = useRef<(() => void) | null>(null);

  // the page loader finished: start the Hero recording (once)
  useEffect(() => {
    readyRef.current = ready;
    if (ready && autoVoice) autoRef.current?.();
  }, [ready, autoVoice]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);

    let disposed = false;

    // ---------- audio / voice ----------
    let audioCtx: AudioContext | null = null;
    let currentAudio: HTMLAudioElement | null = null;
    let speaking = false;
    let session = 0;
    let activeId: string | null = null;
    let activeBtn: HTMLElement | null = null;
    let startTimer: number | undefined;
    let endTimer: number | undefined;

    const ensureCtx = () => {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') void audioCtx.resume();
      } catch {
        /* ignore */
      }
    };

    const setPressed = (btn: HTMLElement | null) => {
      document.querySelectorAll<HTMLElement>('[data-assistant-trigger]').forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    };

    const stop = () => {
      session += 1;
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.removeAttribute('src');
        currentAudio = null;
      }
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* ignore */
      }
      speaking = false;
      activeId = null;
      activeBtn = null;
      setPressed(null);
    };

    const speakFallback = (text: string, token: number) => {
      const synth = window.speechSynthesis;
      if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
        speaking = true; // still mark playing for logic that depends on it
        return;
      }
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      const words = text.split(/\s+/).length;
      u.rate = clamp(words / WORDS_PER_SEC / (EXPLAIN_SECONDS - 1), 0.85, 1.3);
      u.onstart = () => {
        if (token === session) speaking = true;
      };
      u.onend = u.onerror = () => {
        if (token === session) speaking = false;
      };
      synth.speak(u);
    };

    // ---------- automatic Hero recording on page open ----------
    const GESTURES = ['pointerup', 'touchend', 'keydown', 'click'] as const;
    let gestureArmed = false;
    let autoDone = false;

    const startHeroNow = (auto: boolean) => {
      inject(); // make sure the Hero "i" button exists
      const hero = document.getElementById('hero');
      if (!hero || disposed) return false;
      const btn = hero.querySelector<HTMLElement>(':scope > [data-assistant-trigger]');
      stop();
      if (!auto) ensureCtx();
      activeId = 'hero';
      activeBtn = btn;
      setPressed(btn);
      begin('hero', session, auto);
      return true;
    };

    const onFirstGesture = (e: Event) => {
      // the "i" button handles its own click
      if ((e.target as Element | null)?.closest?.('[data-assistant-trigger]')) return;
      if (e instanceof KeyboardEvent && e.key === 'Escape') return;
      disarmGesture();
      if (!activeId) startHeroNow(false);
    };
    function armGesture() {
      if (gestureArmed || disposed) return;
      gestureArmed = true;
      GESTURES.forEach((g) => window.addEventListener(g, onFirstGesture, true));
    }
    function disarmGesture() {
      if (!gestureArmed) return;
      gestureArmed = false;
      GESTURES.forEach((g) => window.removeEventListener(g, onFirstGesture, true));
    }

    const runAuto = () => {
      if (!autoVoice || autoDone || disposed || !readyRef.current) return;
      autoDone = true;
      // only when the Hero section is on screen (Home page); wait a moment for it to mount
      let tries = 0;
      const attempt = () => {
        if (disposed) return;
        if (document.getElementById('hero')) {
          if (!activeId) startHeroNow(true);
        } else if (tries++ < 20) {
          window.setTimeout(attempt, 150);
        }
      };
      attempt();
    };
    autoRef.current = autoVoice ? runAuto : null;

    const scriptFor = (id: string): { script: string; audioUrl?: string } | null => {
      const sec = ASSISTANT_SECTIONS.find((x) => x.id === id);
      return sec ?? null;
    };

    const armEnd = (token: number, ms: number) => {
      window.clearTimeout(endTimer);
      endTimer = window.setTimeout(() => {
        if (token === session) stop();
      }, ms);
    };

    const begin = (id: string, token: number, auto = false) => {
      if (token !== session) return;
      const cfg = scriptFor(id);
      if (!cfg) return;

      // recorded voice plays to its end; this is only a safety limit
      armEnd(token, MAX_AUDIO_SECONDS * 1000);

      let fellBack = false;
      const fallback = () => {
        if (fellBack || token !== session) return;
        if (auto) {
          stop(); // automatic start: never fall back to the browser voice
          armGesture(); // Safari/Firefox may report a different autoplay refusal
          return;
        }
        fellBack = true;
        if (currentAudio) {
          currentAudio.pause();
          currentAudio = null;
        }
        armEnd(token, EXPLAIN_SECONDS * 1000);
        speakFallback(cfg.script, token);
      };

      const audio = new Audio(cfg.audioUrl ?? `/audio/${id}.mp3`);
      audio.preload = 'auto';
      currentAudio = audio;
      audio.addEventListener('error', fallback);
      audio.addEventListener('playing', () => {
        if (token === session && !fellBack) speaking = true;
      });
      audio.addEventListener('ended', () => {
        if (token === session && !fellBack) stop();
      });

      audio.play().catch(() => {
        if (!auto) {
          fallback();
          return;
        }
        // Autoplay with sound is blocked until the visitor interacts. Arm the
        // first gesture fallback for every refusal, not only NotAllowedError.
        if (token === session) stop();
        armGesture();
      });
    };

    // ---------- info buttons ----------
    /** Click handler shared by every info button. */
    const trigger = (btn: HTMLElement, sectionId: string, kind: 'section' | 'card', resolve?: () => string | null) => {
      const id = resolve ? resolve() : (btn.dataset.assistantId ?? null);
      if (!id) return;

      if (activeBtn === btn && activeId === id) {
        stop();
        return;
      }
      disarmGesture(); // the visitor started a recording by hand
      stop();
      ensureCtx(); // unlock audio inside the user gesture
      activeId = id;
      activeBtn = btn;
      setPressed(btn);
      const token = session;
      if (kind === 'section') scrollToSection(sectionId);
      begin(id, token);
    };

    const addButton = (
      host: HTMLElement,
      sectionId: string,
      kind: 'section' | 'card',
      opts: { id?: string; resolve?: () => string | null; extraClass?: string; label?: string } = {}
    ) => {
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `awgzo-assist-btn${kind === 'card' ? ' awgzo-assist-btn--card' : ''}${
        opts.extraClass ? ` ${opts.extraClass}` : ''
      }`;
      b.dataset.assistantTrigger = kind === 'section' ? sectionId : `${sectionId}-card`;
      if (opts.id) b.dataset.assistantId = opts.id;
      const label = opts.label ?? (kind === 'section' ? 'Explain this section' : 'Explain this card');
      b.setAttribute('aria-label', label);
      b.setAttribute('aria-pressed', 'false');
      b.title = label;
      b.textContent = 'i';
      b.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation(); // never trigger the card underneath (e.g. project page link)
        trigger(b, sectionId, kind, opts.resolve);
      });
      host.appendChild(b);
    };

    const hasBtn = (host: Element | null | undefined) =>
      !!host && !!host.querySelector(':scope > [data-assistant-trigger]');

    const inject = () => {
      for (const s of ASSISTANT_SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        if (hasBtn(el)) continue;
        addButton(el, s.id, 'section', { id: s.id });
      }
      // stop if the section that owned the active button has gone away
      if (activeId && activeBtn && !activeBtn.isConnected) stop();
    };

    let injectQueued = false;
    const queueInject = () => {
      if (injectQueued) return;
      injectQueued = true;
      requestAnimationFrame(() => {
        injectQueued = false;
        if (!disposed) inject();
      });
    };
    inject();
    const mo = new MutationObserver(queueInject);
    mo.observe(document.body, { childList: true, subtree: true });
    runAuto(); // no-op until the loader is done (see the `ready` prop)

    // ---------- cleanup ----------
    return () => {
      disposed = true;
      autoRef.current = null;
      disarmGesture();
      mo.disconnect();
      stop();
      document.querySelectorAll('[data-assistant-trigger]').forEach((b) => b.remove());
      style.remove();
      void audioCtx?.close();
    };
  }, []);

  return null;
}
