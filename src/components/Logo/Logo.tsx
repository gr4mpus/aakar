/**
 * Studio Akaar logo — the official artwork (media-src/brand/Studio_Akaar_logo.pdf),
 * traced to inline SVG: same shapes, brush strokes, lettering and colours.
 * The parts animate in (knead, orbit, rise, brush, wordmark) but always settle
 * on the exact logo. Wrap it in a link at the call site if it should navigate.
 */
import { useEffect, useRef } from 'react';
import './logo.css';
import { logoArt as a, LOGO_COLORS as c, LOGO_LINES, LOGO_VIEW } from './art';
import { initLogo } from './logo-behaviour';

type Props = {
  /** Unique per page if the logo is rendered more than once (SVG ids must not clash). */
  id?: string;
  className?: string;
  /** Render only the emblem, without the wordmark. */
  emblemOnly?: boolean;
};

const lines = [
  { key: '1', d: a.studio, fill: c.word, box: LOGO_LINES.studio },
  { key: '2', d: a.akaar, fill: c.word, box: LOGO_LINES.akaar },
  { key: '3', d: a.tagline, fill: c.tagline, box: LOGO_LINES.tagline },
];

export default function Logo({ id = 'ak', className, emblemOnly = false }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => initLogo(ref.current!), []);
  const viewH = emblemOnly ? LOGO_VIEW.emblemH : LOGO_VIEW.h;

  return (
    <svg
      ref={ref}
      className={className ? `akaar-logo ${className}` : 'akaar-logo'}
      data-akaar-logo=""
      viewBox={`0 0 ${LOGO_VIEW.w} ${viewH}`}
      width={LOGO_VIEW.w}
      height={viewH}
      role="img"
      aria-labelledby={`${id}-t`}
    >
      <title id={`${id}-t`}>Studio Akaar — Create. Connect. Express.</title>
      <defs>
        <clipPath id={`${id}-pc`}>
          <rect className="lg-rise" x="140" y="255" width="205" height="262" />
        </clipPath>
        <clipPath id={`${id}-sc`}>
          <use href={`#${id}-pb`} />
        </clipPath>
        <mask id={`${id}-bm`}>
          <path className="lg-sweep" pathLength="1" d="M196 500C240 450 285 405 350 372" />
        </mask>
        {!emblemOnly &&
          lines.map((l) => (
            <clipPath key={l.key} id={`${id}${l.key}c`}>
              <rect x="0" y={Math.floor(l.box[1]) - 2} width={LOGO_VIEW.w} height={Math.ceil(l.box[3] - l.box[1]) + 4} />
            </clipPath>
          ))}
      </defs>

      <g className="lg-emblem">
        <g className="lg-par lg-par-blob">
          <path className="lg-blob" fill={c.ochre} fillRule="evenodd" d={a.blob} />
        </g>
        <g className="lg-par lg-par-cres">
          <path className="lg-cres" fill={c.charcoal} fillRule="evenodd" d={a.cres} />
        </g>
        <g className="lg-par lg-par-pot">
          <g clipPath={`url(#${id}-pc)`}>
            <g className="lg-pot">
              <path id={`${id}-pb`} className="lg-pot-body" fill={c.terracotta} fillRule="evenodd" d={a.pot} />
              {/* Dry-brush slip strokes, clipped to the vase and painted on by one masked sweep. */}
              <g clipPath={`url(#${id}-sc)`}>
                <g className="lg-brush" mask={`url(#${id}-bm)`}>
                  <path fill={c.brush} fillRule="evenodd" d={a.streak} />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>

      {!emblemOnly && (
        <g className="lg-type">
          {lines.map((l) => (
            <g key={l.key} clipPath={`url(#${id}${l.key}c)`}>
              <path className={`lg-line lg-l${l.key}`} fill={l.fill} fillRule="evenodd" d={l.d} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
