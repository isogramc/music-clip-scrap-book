import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./styles/ProfilePage.css";
import CreateProject from "../components/CreateProject";
import SongRow from "../components/SongRow";
import ProjectsSelect from "../components/ProjectsSelect";
import Playback from "../components/Playback";
import VideoTuts from "../components/VideoTuts";
import Piano from "../components/Piano";
import { PlusIcon, RecordIcon, StopIcon, TrophyIcon, VideoIcon } from "../components/Icons";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/auth.context";
import { getPiano, playNote } from "../music/piano";
import { dailyChallenge, matchesSolution, playbackPosition, MAX_GAP, DEFAULT_GAP } from "../music/notes";

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
};

function ProfilePage() {
  const { user } = useAuth();
  const challenge = useMemo(() => dailyChallenge(), []);
  const firstName = (user.fullName || "").trim().split(/\s+/)[0];

  const [projects, setProjects] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showTutorials, setShowTutorials] = useState(false);

  const [recording, setRecording] = useState(false);
  const [notes, setNotes] = useState([]);
  const [times, setTimes] = useState([]);
  const [instructions, setInstructions] = useState("");
  const [isChallenge, setIsChallenge] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null); // { type, text }
  const [savedTrack, setSavedTrack] = useState(null);
  const lastNoteAt = useRef(null);

  const loadProjects = useCallback(async () => {
    try {
      const { data } = await api.get("/songs", { params: { userId: user.id } });
      setProjects(data);
      setLoadError("");
      // Pre-select the first song so Record works straight away.
      setSelectedProject((current) => current || (data[0] ? String(data[0].id) : ""));
    } catch (err) {
      setLoadError(errorMessage(err, "Couldn't load your songs."));
      setProjects((current) => current ?? []);
    }
  }, [user.id]);

  useEffect(() => {
    loadProjects();
    getPiano(); // start downloading piano samples early
  }, [loadProjects]);

  const selectedSong = projects?.find((p) => String(p.id) === String(selectedProject));

  const resetRecording = () => {
    setNotes([]);
    setTimes([]);
    setInstructions("");
    setIsChallenge(false);
    lastNoteAt.current = null;
  };

  const handlePlay = (note) => {
    playNote(note);
    if (!recording) return;
    // Keep the rhythm you played, but shorten long pauses.
    const now = performance.now() / 1000;
    const gap = lastNoteAt.current === null ? 0 : Math.min(now - lastNoteAt.current, MAX_GAP);
    lastNoteAt.current = now;
    setTimes((t) => [...t, t.length ? t[t.length - 1] + gap : 0]);
    setNotes((n) => [...n, note]);
  };

  const toggleRecording = () => {
    if (recording) {
      setRecording(false);
      return;
    }
    resetRecording();
    setSaveMessage(null);
    setSavedTrack(null);
    setRecording(true);
  };

  const save = async () => {
    if (!notes.length) {
      setSaveMessage({ type: "info", text: "Play a few notes first." });
      return;
    }
    const solved = isChallenge && matchesSolution(notes, challenge.solution);
    const roundedTimes = times.map((t) => Math.round(t * 1000) / 1000);
    const track = {
      songId: Number(selectedProject),
      instructions: instructions.trim() || (isChallenge ? "Daily challenge" : "Untitled track"),
      notes,
      times: roundedTimes,
      notesPositions: notes.map(playbackPosition),
      duration: roundedTimes[roundedTimes.length - 1] + DEFAULT_GAP,
      isChallenge,
      challengeGame: isChallenge ? challenge.date : null,
      solutionCg: isChallenge ? challenge.solution : [],
      solved,
    };

    setSaving(true);
    setSaveMessage(null);
    try {
      const { data } = await api.post("/tracks", track);
      setSavedTrack(data);
      setRecording(false);
      resetRecording();
      setSaveMessage(
        isChallenge
          ? solved
            ? { type: "success", text: "Saved - and you solved today's challenge! 🎉" }
            : { type: "info", text: "Saved. That wasn't quite the scale - give the challenge another go." }
          : { type: "success", text: `Track saved to ${selectedSong?.title || "your song"}.` }
      );
    } catch (err) {
      setSaveMessage({ type: "error", text: errorMessage(err, "Couldn't save the track.") });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this song and all its tracks?")) return;
    try {
      await api.delete(`/songs/${id}`);
      if (String(selectedProject) === String(id)) setSelectedProject("");
      loadProjects();
    } catch (err) {
      alert(errorMessage(err, "Couldn't delete the song."));
    }
  };

  const [addingExamples, setAddingExamples] = useState(false);
  const addExampleSongs = async () => {
    setAddingExamples(true);
    try {
      await api.post("/starter-songs");
      await loadProjects();
    } catch (err) {
      alert(errorMessage(err, "Couldn't add the example songs."));
    } finally {
      setAddingExamples(false);
    }
  };

  const handleCreated = () => {
    setShowCreate(false);
    loadProjects();
  };

  return (
    <div className="page profile-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">{challenge.date}</span>
          <h1>{greeting()}{firstName ? `, ${firstName}` : ""}</h1>
          <p>Play, record and replay your practice - all in one place.</p>
        </div>
        <div className="row">
          <button className="btn btn-secondary" onClick={() => setShowTutorials(!showTutorials)} aria-pressed={showTutorials}>
            <VideoIcon width={18} height={18} /> {showTutorials ? "Hide tutorial" : "Tutorial"}
          </button>
          <button className="btn btn-primary create-project" onClick={() => setShowCreate(true)}>
            <PlusIcon width={18} height={18} /> New song
          </button>
        </div>
      </header>

      <section className="challenge-banner daily-challenge">
        <span className="challenge-icon"><TrophyIcon /></span>
        <div>
          <span className="eyebrow">Today&apos;s challenge</span>
          <p className="challenge-title">{challenge.title}</p>
          <p className="small">Press Record, tick &ldquo;Enter today&apos;s challenge&rdquo; and play the scale from the lower octave up.</p>
        </div>
      </section>

      <div className="workspace">
        <div className="workspace-main stack">
          {showTutorials && (
            <section className="card tutorials">
              <div className="card-header"><h2>Tutorial</h2></div>
              <VideoTuts />
            </section>
          )}

          <section className={`card piano-container${recording ? " is-recording" : ""}`}>
            <div className="card-header">
              <div>
                <h2>Piano</h2>
                <p className="muted keyboard-tip">Click the keys or use your keyboard: Z to M is the lower octave, Q to U the upper one.</p>
              </div>
              <div className="row record-controls">
                <ProjectsSelect
                  projects={projects}
                  value={selectedProject}
                  selectProject={(id) => {
                    setSelectedProject(id);
                    setRecording(false);
                  }}
                />
                <button
                  className={`btn ${recording ? "btn-secondary" : "btn-record"} record-button`}
                  onClick={toggleRecording}
                  disabled={!selectedProject}
                  title={selectedProject ? "" : "Choose a song to record into"}
                >
                  {recording ? <><StopIcon width={16} height={16} /> Stop recording</> : <><RecordIcon width={16} height={16} /> Record</>}
                </button>
              </div>
            </div>

            <Piano onPlay={handlePlay} />

            {recording && (
              <div className="recorder recorded-section">
                <div className="recorder-status">
                  <span className="rec-dot" aria-hidden="true" /> Recording into <strong>{selectedSong?.title || "your song"}</strong>
                </div>
                <div className="note-strip recorded-display" aria-live="polite" data-notes={notes.join(" ")}>
                  {notes.length ? notes.map((n, i) => <span className="note-chip" key={i}>{n}</span>) : <span className="muted small">Notes you play will appear here.</span>}
                </div>
                <div className="recorder-fields">
                  <div className="field">
                    <label htmlFor="track-instructions">Label <span className="muted">(optional)</span></label>
                    <input id="track-instructions" className="input" type="text" placeholder="e.g. left hand, slowly" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
                  </div>
                  <label className="checkbox">
                    <input type="checkbox" checked={isChallenge} onChange={(e) => setIsChallenge(e.target.checked)} />
                    Enter today&apos;s challenge
                  </label>
                </div>
                <div className="row recorded-actions">
                  <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
                  <button className="btn btn-ghost" onClick={resetRecording} disabled={saving || !notes.length}>Start over</button>
                </div>
              </div>
            )}

            {saveMessage && <p className={`alert alert-${saveMessage.type === "error" ? "error error-message" : saveMessage.type} save-message`}>{saveMessage.text}</p>}
            {savedTrack && (
              <div className="saved-track playback-controls">
                <Playback track={savedTrack} onDelete={() => setSavedTrack(null)} />
              </div>
            )}
          </section>
        </div>

        <aside className="card workspace-songs contains-projects-list-ai">
          <div className="card-header">
            <div>
              <h2>Your songs</h2>
              <p className="muted">Open a song to see its tracks and play along.</p>
            </div>
          </div>
          {loadError && <p className="alert error-message">{loadError}</p>}
          {projects === null && <p className="muted">Loading…</p>}
          {projects?.length === 0 && !loadError && (
            <div className="empty-state">
              <p>No songs yet. Create one, or start with a few examples.</p>
              <button className="btn btn-secondary" onClick={addExampleSongs} disabled={addingExamples}>
                {addingExamples ? "Adding…" : "Add example songs"}
              </button>
            </div>
          )}
          <ul className="song-list">
            {projects?.map((project) => (
              <SongRow key={project.id} id={project.id} image={project.image} title={project.title} description={project.description} handleDelete={handleDelete} />
            ))}
          </ul>
        </aside>
      </div>

      {showCreate && <CreateProject onCreated={handleCreated} onClose={() => setShowCreate(false)} />}
    </div>
  );
}

export default ProfilePage;
