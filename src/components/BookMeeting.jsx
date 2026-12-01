import { useEffect, useRef, useState } from 'react';
import { meeting as M, CALENDLY_URL, t } from '../content.js';
import { Reveal, Swap, Arrow } from './ui.jsx';

// Calendly embed URL: dark colours to match the site, no cookie banner (ours handles that).
function embedUrl() {
  const u = new URL(CALENDLY_URL);
  u.searchParams.set('embed_domain', window.location.hostname);
  u.searchParams.set('embed_type', 'Inline');
  u.searchParams.set('hide_gdpr_banner', '1');
  u.searchParams.set('background_color', '15131c');
  u.searchParams.set('text_color', 'f3f0ea');
  u.searchParams.set('primary_color', 'ffab5c');
  return u.toString();
}

// "Book a call" callout. The button opens a pop-up with the Calendly booking page inside.
export default function BookMeeting({ mode }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const closeBtn = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    if (!open) return;
    const lenis = window.__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      lenis?.start();
      opener.current?.focus();
    };
  }, [open]);

  const show = () => { setLoaded(false); setOpen(true); };

  return (
    <section id="book-a-call" className="meet-sec"><div className="wrap">
      <Reveal className="meet">
        <div className="meet-glow" />
        <Swap k={mode} className="meet-copy">
          <div className="eyebrow">{t(M.eyebrow, mode)}</div>
          <h2 className="serif">{t(M.title, mode)[0]}<br /><em className="gel">{t(M.title, mode)[1]}</em></h2>
          <p className="muted meet-body">{t(M.body, mode)}</p>
        </Swap>
        <div className="meet-act">
          <button ref={opener} type="button" className="btn btn-main" onClick={show} aria-haspopup="dialog">
            <CalIcon /> {M.cta} <Arrow />
          </button>
          <div className="meet-note">{M.note}</div>
        </div>
      </Reveal>
    </div>

    {open && (
      <div className="meet-modal" role="dialog" aria-modal="true" aria-label={M.modalTitle} onClick={() => setOpen(false)} data-lenis-prevent>
        <div className="meet-panel" onClick={(e) => e.stopPropagation()}>
          <div className="meet-head">
            <b>{M.modalTitle}</b>
            <button ref={closeBtn} type="button" className="meet-x" onClick={() => setOpen(false)} aria-label={M.close}>×</button>
          </div>
          <div className="meet-frame">
            {!loaded && <div className="meet-spin" aria-hidden />}
            <iframe src={embedUrl()} title={M.modalTitle} onLoad={() => setLoaded(true)} />
          </div>
        </div>
      </div>
    )}
    </section>
  );
}

const CalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M16 3v4M8 3v4M3 10h18" />
  </svg>
);
