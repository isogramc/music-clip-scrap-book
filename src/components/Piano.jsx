import { useEffect, useState } from "react";
import { NOTE_FOR_CODE } from "../music/notes";
import PianoKeys from "./PianoKeys";

const isTyping = (target) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

// Playable piano: click the keys or use the computer keyboard.
function Piano({ onPlay, showHints = true }) {
  const [pressed, setPressed] = useState(null);

  const press = (note) => {
    onPlay(note);
    setPressed(note);
  };

  useEffect(() => {
    if (!pressed) return;
    const timer = setTimeout(() => setPressed(null), 180);
    return () => clearTimeout(timer);
  }, [pressed]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      const note = NOTE_FOR_CODE[e.code];
      if (note) {
        e.preventDefault();
        press(note);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="piano-scroll">
      <PianoKeys onKey={press} pressed={pressed} showHints={showHints} />
    </div>
  );
}

export default Piano;
