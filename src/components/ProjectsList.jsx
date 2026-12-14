import { useEffect, useState } from "react"
import api, { errorMessage } from "../services/api";
import SongCard from "./SongCard";

// Songs from everyone, shown on the landing page.
function ProjectsList({ limit = 8 }) {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/songs", { params: { _sort: "id", _order: "desc", _limit: limit } })
      .then(({ data }) => setProjects(data))
      .catch((err) => setError(errorMessage(err, "Couldn't load songs.")));
  }, [limit]);

  if (error) return <p className="alert error-message">{error}</p>;
  if (!projects) return <p className="muted">Loading songs…</p>;
  if (!projects.length) return <p className="muted">No songs yet - be the first.</p>;

  return (
    <div className="song-grid">
      {projects.map((project) => (
        <SongCard key={project.id} image={project.image} title={project.title} description={project.description} genre={project.genre} />
      ))}
    </div>
  );
}
export default ProjectsList
