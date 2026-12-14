import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router';
import LandingPage from './pages/LandingPage';
import ProfilePage from './pages/ProfilePage';
import SignUpPage from './pages/SignUpPage';
import ProfilePageKeys from './pages/ProfilePageKeys';
import Login from './components/Login';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/TeamPage';
import './App.css';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { useAuth } from './context/auth.context';

// Sends logged-out visitors to the home page and opens the login popup.
function RequireAuth({ children, onMissing }) {
  const { isLoggedIn } = useAuth();
  useEffect(() => {
    if (!isLoggedIn) onMissing(true);
  }, [isLoggedIn, onMissing]);
  return isLoggedIn ? children : <Navigate to="/" replace />;
}

function App() {
  const { isLoggedIn, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <Navbar logOut={handleLogout} setShowLogin={setShowLogin} />
      {showLogin && <Login setShowLogin={setShowLogin} />}
      <main className="app-main">
      <Routes>
        <Route path="/" element={isLoggedIn ? <Navigate to="/profile" replace /> : <LandingPage onLogin={() => setShowLogin(true)} />} />
        <Route path="/profile" element={<RequireAuth onMissing={setShowLogin}><ProfilePage /></RequireAuth>} />
        <Route path="/edit/:songId" element={<RequireAuth onMissing={setShowLogin}><ProfilePageKeys /></RequireAuth>} />
        <Route path="/signup" element={<SignUpPage onLogin={() => setShowLogin(true)} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
