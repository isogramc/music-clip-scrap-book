import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth.context";
import { errorMessage } from "../services/api";
import { CloseIcon } from "./Icons";
import mark from "../assets/logo-mark.svg";

function Login({ setShowLogin }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const close = () => setShowLogin(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      close();
      navigate("/profile");
    } catch (err) {
      setError(errorMessage(err, "Login failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal login-popup" role="dialog" aria-modal="true" aria-labelledby="login-title" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close close-button" onClick={close} aria-label="Close"><CloseIcon /></button>
        <img src={mark} alt="" className="brand-mark" width={44} height={44} />
        <h2 id="login-title">Welcome back</h2>
        <p>Log in to pick up where you left off.</p>
        <form onSubmit={handleLogin} className="auth-form login-form">
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input id="login-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input id="login-password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {error && <p className="alert error-message">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>
        <p className="modal-footer">
          New to Piano Diary? <Link to="/signup" onClick={close}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
export default Login;
