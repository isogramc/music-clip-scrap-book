import * as Tone from "tone";
import { noteTimes } from "./notes";

const NOTE_LENGTH = "8n";
let sampler = null;
let samplesLoaded = null;
let onPlaybackEnd = null;

// One shared piano for the whole app, so the samples are downloaded once.
export function getPiano() {
  if (!sampler) {
    sampler = new Tone.Sampler({
      urls: {
        C3: "C3.mp3", "D#3": "Ds3.mp3", "F#3": "Fs3.mp3", A3: "A3.mp3",
        C4: "C4.mp3", "D#4": "Ds4.mp3", "F#4": "Fs4.mp3", A4: "A4.mp3", C5: "C5.mp3",
      },
      release: 1,
      baseUrl: "https://tonejs.github.io/audio/salamander/",
    }).toDestination();
    samplesLoaded = Tone.loaded();
  }
  return sampler;
}

async function ready() {
  await Tone.start(); // browsers only allow audio after a click or key press
  getPiano();
  await samplesLoaded;
}

export async function playNote(note) {
  await ready();
  getPiano().triggerAttackRelease(note, 1.2);
}

export function stopPlayback() {
  const transport = Tone.getTransport();
  transport.stop();
  transport.cancel(0);
  if (sampler) sampler.releaseAll();
  const callback = onPlaybackEnd;
  onPlaybackEnd = null;
  callback?.();
}

// Plays a recorded track. onNote(index) fires in sync with each note.
export async function playTrack(track, { onNote, onEnd } = {}) {
  const notes = track?.notes ?? [];
  if (!notes.length) return;
  await ready();
  stopPlayback();

  const times = noteTimes(track);
  const transport = Tone.getTransport();
  const draw = Tone.getDraw();

  notes.forEach((note, i) => {
    transport.schedule((time) => {
      getPiano().triggerAttackRelease(note, NOTE_LENGTH, time);
      draw.schedule(() => onNote?.(i), time);
    }, times[i]);
  });
  transport.schedule((time) => draw.schedule(stopPlayback, time), times[times.length - 1] + 0.6);

  onPlaybackEnd = onEnd;
  transport.position = 0;
  transport.start();
}
