import { Note } from "tonal";
import { PIANO_NOTES, LABEL_FOR_NOTE } from "../music/notes";

const WHITE_COUNT = PIANO_NOTES.filter((k) => !k.isBlack).length;
const BLACK_RATIO = 0.62; // black key width relative to a white key

// Visual two-octave keyboard (C3 to B4) shared by the workspace and the play-along page.
// litMidi: Set of MIDI numbers to highlight. pressed: note name briefly shown as pressed.
function PianoKeys({ onKey, litMidi, pressed, showHints = false, label = "Piano keyboard" }) {
  let whitesSoFar = 0;
  return (
    <div className="piano" role="group" aria-label={label}>
      {PIANO_NOTES.map(({ note, isBlack }) => {
        const lit = litMidi?.has(Note.midi(note));
        const classes = `piano-key ${isBlack ? "black" : "white"}${lit ? " is-lit" : ""}${pressed === note ? " is-pressed" : ""}`;
        const hint = showHints && <span className="key-hint">{LABEL_FOR_NOTE[note]}</span>;

        if (!isBlack) {
          whitesSoFar += 1;
          return (
            <button type="button" key={note} className={classes} onClick={() => onKey(note)} aria-label={note}>
              <span className="key-note">{note.startsWith("C") ? note : ""}</span>
              {hint}
            </button>
          );
        }
        // Centre the black key on the line between the previous white key and the next one.
        const unit = `((100% - 20px) / ${WHITE_COUNT})`;
        const style = {
          width: `calc(${unit} * ${BLACK_RATIO})`,
          left: `calc(10px + ${unit} * ${whitesSoFar} - ${unit} * ${BLACK_RATIO / 2})`,
        };
        return (
          <button type="button" key={note} className={classes} style={style} onClick={() => onKey(note)} aria-label={note}>
            {hint}
          </button>
        );
      })}
    </div>
  );
}

export default PianoKeys;
