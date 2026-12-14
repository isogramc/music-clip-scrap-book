import { Note, Scale } from "tonal";

const WHITE = ["C", "D", "E", "F", "G", "A", "B"];
const BLACK = ["C#", "D#", "F#", "G#", "A#"];
const CHROMATIC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// The two octaves (C3 to B4) used everywhere in the app.
export const PIANO_NOTES = [3, 4].flatMap((octave) =>
  CHROMATIC.map((name) => ({ note: name + octave, isBlack: name.includes("#") }))
);

// Computer-keyboard shortcuts (physical key positions, like a music tracker):
// bottom row plays octave 3, top row plays octave 4.
const KEY_CODES = [
  ["KeyZ", "z"], ["KeyS", "s"], ["KeyX", "x"], ["KeyD", "d"], ["KeyC", "c"], ["KeyV", "v"],
  ["KeyG", "g"], ["KeyB", "b"], ["KeyH", "h"], ["KeyN", "n"], ["KeyJ", "j"], ["KeyM", "m"],
  ["KeyQ", "q"], ["Digit2", "2"], ["KeyW", "w"], ["Digit3", "3"], ["KeyE", "e"], ["KeyR", "r"],
  ["Digit5", "5"], ["KeyT", "t"], ["Digit6", "6"], ["KeyY", "y"], ["Digit7", "7"], ["KeyU", "u"],
];
export const NOTE_FOR_CODE = Object.fromEntries(KEY_CODES.map(([code], i) => [code, PIANO_NOTES[i].note]));
export const LABEL_FOR_NOTE = Object.fromEntries(KEY_CODES.map(([, label], i) => [PIANO_NOTES[i].note, label]));

// Key order of the play-along keyboard: 10 black keys first, then 14 white keys.
// (The CSS positions keys by this order, so keep it.)
export const PLAYBACK_KEYS = [
  ...[3, 4].flatMap((octave) => BLACK.map((n) => n + octave)),
  ...[3, 4].flatMap((octave) => WHITE.map((n) => n + octave)),
];

const sameNote = (a, b) => Note.midi(a) !== null && Note.midi(a) === Note.midi(b);

export function playbackPosition(note) {
  return PLAYBACK_KEYS.findIndex((key) => sameNote(key, note));
}

// ---------- Timing ----------
export const DEFAULT_GAP = 0.5; // seconds between notes for tracks recorded before timing was saved
export const MAX_GAP = 2; // long pauses while recording are shortened to this

export function noteTimes(track) {
  const notes = track?.notes ?? [];
  if (Array.isArray(track?.times) && track.times.length === notes.length) return track.times;
  return notes.map((_, i) => i * DEFAULT_GAP);
}

// ---------- Daily challenge ----------
const CHALLENGE_KEYS = ["C", "G", "D", "A", "E", "F", "Bb", "Eb", "Ab", "B", "Db", "F#"];

export function dailyChallenge(date = new Date()) {
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const key = CHALLENGE_KEYS[dayNumber % CHALLENGE_KEYS.length];
  // One ascending octave, starting in octave 3 so it fits on the C3 to B4 keyboard.
  const solution = [...Scale.get(`${key}3 major`).notes, Note.transpose(`${key}3`, "8P")];
  return {
    date: date.toLocaleDateString(),
    key,
    title: `Record ${/^[AEF]/.test(key) ? "an" : "a"} ${key.replace("b", "♭").replace("#", "♯")} major scale (ascending)`,
    solution,
  };
}

export function matchesSolution(notes, solution) {
  return notes.length === solution.length && notes.every((note, i) => sameNote(note, solution[i]));
}
