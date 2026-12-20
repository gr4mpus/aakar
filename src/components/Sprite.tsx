// One inline sprite per page; icons reference it with <use href="#i-name">.
import { logoArt as a, LOGO_COLORS as c } from './Logo/art';
export default function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <path id="i-leaf-shape" d="M0 0C5-7 15-9 24-6C17 1 8 4 0 0Z" />
      </defs>
      {/* The Studio Akaar logo (traced from the official PDF, exact colours). */}
      <symbol id="i-emblem" viewBox="2 0 492 516">
        <path fill={c.ochre} fillRule="evenodd" d={a.blob} />
        <path fill={c.charcoal} fillRule="evenodd" d={a.cres} />
        <path fill={c.terracotta} fillRule="evenodd" d={a.pot} />
        <path fill={c.brush} fillRule="evenodd" d={a.streak} />
      </symbol>
      <symbol id="i-wordmark" viewBox="34 536 432 124">
        <path fill={c.word} fillRule="evenodd" d={a.studio} />
        <path fill={c.word} fillRule="evenodd" d={a.akaar} />
      </symbol>
      <symbol id="i-logo" viewBox="0 0 500 712">
        <use href="#i-emblem" x="2" y="0" width="492" height="516" />
        <path fill={c.word} fillRule="evenodd" d={a.studio} />
        <path fill={c.word} fillRule="evenodd" d={a.akaar} />
        <path fill={c.tagline} fillRule="evenodd" d={a.tagline} />
      </symbol>
      <symbol id="i-branch" viewBox="0 0 80 160">
        <path d="M40 158C38 120 44 80 36 40C33 26 36 12 42 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <g fill="currentColor">
          <use href="#i-leaf-shape" transform="translate(40 140) rotate(-150)" />
          <use href="#i-leaf-shape" transform="translate(41 122) rotate(-28)" />
          <use href="#i-leaf-shape" transform="translate(42 102) rotate(-156)" />
          <use href="#i-leaf-shape" transform="translate(40 82) rotate(-32)" />
          <use href="#i-leaf-shape" transform="translate(37 62) rotate(-150)" />
          <use href="#i-leaf-shape" transform="translate(36 44) rotate(-36)" />
          <use href="#i-leaf-shape" transform="translate(37 26) rotate(-140) scale(.8)" />
          <use href="#i-leaf-shape" transform="translate(41 8) rotate(-70) scale(.7)" />
        </g>
      </symbol>
      <g>
        <symbol id="i-vase" viewBox="0 0 24 24"><path d="M9 3h6M10 3c0 2-1 3-2 4-3 2-4 5-3 8 1 4 4 6 7 6s6-2 7-6c1-3 0-6-3-8-1-1-2-2-2-4M6 13.5c3 1.5 8 1.5 12 0" /></symbol>
        <symbol id="i-jar" viewBox="0 0 24 24"><path d="M8 4h8v3H8zM7 7c-1 1-1 2-1 4v7a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-7c0-2 0-3-1-4M12 18v-6m0 2c-2 0-3-1-3-3 2 0 3 1 3 3zm0-1c2 0 3-1 3-3-2 0-3 1-3 3z" /></symbol>
        <symbol id="i-sprig" viewBox="0 0 24 24"><path d="M12 21c0-6 1-11 6-16M12 15c-4 0-6-2-6-6 4 0 6 2 6 6zm1.5-4c3 0 5-2 5-5-3 0-5 2-5 5z" /></symbol>
        <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" /></symbol>
        <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8zM9 10V6a3 3 0 0 1 6 0v4" /></symbol>
        <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></symbol>
        <symbol id="i-back" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6" /></symbol>
        <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></symbol>
        <symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.6 3 5.2" /></symbol>
        <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></symbol>
        <symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></symbol>
        <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></symbol>
        <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></symbol>
        <symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14" /></symbol>
        <symbol id="i-chev-l" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></symbol>
        <symbol id="i-chev-r" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></symbol>
        <symbol id="i-sparkle" viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /></symbol>
        <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-8.6-9C2.3 7.6 4.5 5 7.3 5c1.9 0 3.6 1.1 4.7 2.8C13.1 6.1 14.8 5 16.7 5c2.8 0 5 2.6 3.9 6-1.6 4.6-8.6 9-8.6 9z" /></symbol>
        <symbol id="i-box" viewBox="0 0 24 24"><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5L12 12l8.5-4.5M12 12v9" /></symbol>
        <symbol id="i-whatsapp" viewBox="0 0 24 24"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" /><path d="M9 8.5c0 3.3 3.2 6.5 6.5 6.5l1-1.6-2-1-1 .8c-1-.4-2-1.4-2.5-2.5l.8-1-1-2z" /></symbol>
        <symbol id="i-instagram" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8h.01" /></symbol>
        <symbol id="i-external" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" /></symbol>
        <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></symbol>
      </g>
    </svg>
  );
}
