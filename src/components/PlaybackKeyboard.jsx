import { useEffect, useState } from 'react'
import { Note } from 'tonal'
import { playNote, playTrack, stopPlayback } from '../music/piano'
import PianoKeys from './PianoKeys'
import { trackTitle } from '../music/tracks'
import { PlayIcon, StopIcon } from './Icons'

// Play-along: plays the selected track and lights up each key as it sounds.
function PlaybackKeyboard({ track }) {
  const [lit, setLit] = useState(null);
  const [playing, setPlaying] = useState(false);

  // Stop when switching tracks or leaving the page.
  useEffect(() => () => stopPlayback(), [track?.id]);

  const handlePlay = async () => {
    if (!track?.notes?.length) return;
    setPlaying(true);
    await playTrack(track, {
      onNote: (i) => setLit(new Set([Note.midi(track.notes[i])])),
      onEnd: () => {
        setPlaying(false);
        setTimeout(() => setLit(null), 500);
      },
    });
  };

  return (
    <section className="card keys-layout">
      <div className="card-header">
        <div>
          <h2>Play along</h2>
          <p className="muted">
            {track ? <>Now loaded: <strong>{trackTitle(track)}</strong>. Follow the lit keys on your own piano.</> : 'Choose a track to play along with.'}
          </p>
        </div>
        {playing ? (
          <button className="btn btn-secondary btn-play-playalong" onClick={stopPlayback} aria-label="Stop"><StopIcon width={16} height={16} /> Stop</button>
        ) : (
          <button className="btn btn-primary btn-play-playalong" onClick={handlePlay} disabled={!track?.notes?.length} aria-label="Play"><PlayIcon width={16} height={16} /> Play</button>
        )}
      </div>
      <div className="piano-scroll">
        <PianoKeys onKey={playNote} litMidi={lit} label="Play-along keyboard" />
      </div>
    </section>
  );
}

export default PlaybackKeyboard
