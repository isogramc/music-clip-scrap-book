import { noteTimes, DEFAULT_GAP } from "./notes";

export const trackTitle = (track) => {
  if (track.isChallenge) return `Daily challenge${track.challengeGame ? ` · ${track.challengeGame}` : ""}`;
  const text = track.instructions?.trim() || "Untitled track";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const trackLength = (track) => {
  const times = noteTimes(track);
  const seconds = Math.round((times[times.length - 1] ?? 0) + DEFAULT_GAP);
  return `${track.notes.length} notes · ${seconds}s`;
};
