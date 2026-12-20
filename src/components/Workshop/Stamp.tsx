import './Stamp.css';

// Circular studio stamp; rotates with the parent's --py scroll variable.
type Props = { id: string; text: string; center: string; className?: string };

export default function Stamp({ id, text, center, className }: Props) {
  return (
    <span className={className ? `stamp ${className}` : 'stamp'} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <defs>
          <path id={`st-${id}`} d="M50 50m-35 0a35 35 0 1 1 70 0a35 35 0 1 1-70 0" />
        </defs>
        <g className="stamp__spin">
          <circle cx="50" cy="50" r="46" className="stamp__ring" />
          <text>
            <textPath href={`#st-${id}`} textLength="218">
              {text}
            </textPath>
          </text>
        </g>
      </svg>
      <b>{center}</b>
    </span>
  );
}
