import './HandNote.css';
import { noteLines } from './note-glyphs';

// "Shape it. Personalize it. Make it yours." — outlined glyphs (no font
// download) with a hand-sketched heart. Static: it fades in with the hero copy.
export default function HandNote({ id = 'handnote-t' }: { id?: string }) {
  return (
    <svg className="handnote" viewBox="0 0 230 150" role="img" aria-labelledby={id}>
      <title id={id}>Shape it. Personalize it. Make it yours.</title>
      {noteLines.map((l, i) => (
        <path key={i} className="hn-line" d={l.d} />
      ))}
      <path className="hn-doodle" d="M213 108c-5-8-16-3-11 6 2 4 8 7 11 10 3-3 9-6 11-10 5-9-6-14-11-6zM207 82l-3-7M215 79v-8M223 82l3-7" />
    </svg>
  );
}
