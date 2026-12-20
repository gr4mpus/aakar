type Props = { name: string; size?: number; className?: string };

/** Icon from the inline sprite (<Sprite />): <use href="#i-name">. */
export default function Icon({ name, size = 20, className }: Props) {
  return (
    <svg className={className ? `icon ${className}` : 'icon'} width={size} height={size} aria-hidden="true" focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}
