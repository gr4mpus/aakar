// Static emblem (no animation) for the header and footer. Draws the shared
// <symbol id="i-emblem"> from the page sprite.
type Props = { size?: number; className?: string };

export default function MiniMark({ size = 30, className }: Props) {
  return (
    <svg className={className ? `minimark ${className}` : 'minimark'} viewBox="0 0 492 516" width={size} height={size} aria-hidden="true">
      <use href="#i-emblem" />
    </svg>
  );
}
