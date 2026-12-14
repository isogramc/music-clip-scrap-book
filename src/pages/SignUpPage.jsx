import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/auth.context';
import { errorMessage } from '../services/api';
import FallbackImage from '../components/FallbackImage';
import defaultAvatar from '../assets/default-avatar.svg';
import './styles/SignUpPage.css';

const MIN_PASSWORD_LENGTH = 6;

function SignUpPage({ onLogin }) {
  const { signup } = useAuth();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const avatarUrl = email ? `https://robohash.org/${encodeURIComponent(email)}.png?size=200x200` : '';

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signup({ email, fullName, password, image: avatarUrl });
      navigate('/profile');
    } catch (err) {
      setError(errorMessage(err, 'Error creating account. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <div className="page auth-page signup-page">
      <div className="card auth-card">
        <div className="auth-card-header">
          <FallbackImage src={avatarUrl} fallback={defaultAvatar} className="avatar avatar-lg" />
          <div>
            <h1>Start your Piano Diary</h1>
            <p>Your account comes with three example songs to explore.</p>
          </div>
        </div>
        <form onSubmit={handleSignUp} className="auth-form signup-form">
          <div className="field">
            <label htmlFor="su-name">Name</label>
            <input id="su-name" className="input" type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor="su-email">Email</label>
            <input id="su-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="su-password">Password</label>
            <input id="su-password" className="input" type="password" placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} value={password} onChange={(e) => setPassword(e.target.value)} minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" required />
          </div>
          {error && <p className="alert error-message">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="modal-footer">Already have an account? <button type="button" className="link-button" onClick={onLogin}>Log in</button></p>
      </div>
    </div>
  );
}

export default SignUpPage;
