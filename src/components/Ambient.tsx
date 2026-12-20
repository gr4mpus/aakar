import type { CSSProperties } from 'react';
import './Ambient.css';

// Page-wide ambient art: a terracotta thread that draws itself with scroll,
// and olive branches that bloom in the margins as they enter the viewport.
const branches = Array.from({ length: 12 }, (_, i) => {
  const left = i % 2 === 0;
  return {
    left,
    top: 4 + i * 8 + (i % 3) * 1.5, // % of page height
    size: 74 + ((i * 37) % 46), // px
    tilt: (left ? 1 : -1) * (14 + ((i * 11) % 22)),
    flip: left ? 1 : -1,
  };
});

export default function Ambient() {
  return (
    <div className="ambient" aria-hidden="true">
      <svg className="thread" viewBox="0 0 100 1000" preserveAspectRatio="none">
        <path pathLength="1" d="M50,0 C68,180 32,360 54,540 C72,720 30,860 50,1000" />
      </svg>
      {/* Phones: two soft clay glows that drift slowly with scroll. */}
      <div className="wash" data-progress="">
        <span className="wash__a" />
        <span className="wash__b" />
      </div>
      <div className="branches">
        {branches.map((b, i) => (
          <span
            key={i}
            className="branch"
            data-reveal=""
            style={
              {
                top: `${b.top}%`,
                [b.left ? 'left' : 'right']: '-18px',
                '--s': `${b.size}px`,
                '--tilt': `${b.tilt}deg`,
                '--flip': b.flip,
              } as CSSProperties
            }
          >
            <svg viewBox="0 0 80 160">
              <use href="#i-branch" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
