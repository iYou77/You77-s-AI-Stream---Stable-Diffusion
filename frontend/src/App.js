import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';

import Register from './components/Register';
import Login from './components/Login';
import Home from './components/Home';
import A1111Generator from './components/a1111Generator';
import RealtimeTxt2ImgGenerator from './components/RealtimeTxt2ImgGenerator';
import VideoGenerator from './components/videoGenerator';
import Screen from './components/screen';
import Upload from './components/upload'; // Importation du composant Upload

function App() {
  const [showLogin, setShowLogin] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('userToken');
    const storedUserName = localStorage.getItem('userName');
    if (token) {
      setIsLoggedIn(true);
      if (storedUserName) {
        setUserName(storedUserName);
      }
    }
  }, []);

  const handleLoginSuccess = (loggedInUserName) => {
    setIsLoggedIn(true);
    setUserName(loggedInUserName);
    localStorage.setItem('userName', loggedInUserName);
  };

  const handleRegisterSuccess = () => {
    setShowLogin(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('userName');
    setIsLoggedIn(false);
    setUserName('');
    setShowLogin(true);
  };

  return (
    <Router>
      <div className="App">
        {/* HEADER */}
        <header className="App-header">
          <h1>Diffusion App</h1>

          {/* NAVIGATION */}
          <nav
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '20px',
              padding: '10px 0',
              borderBottom: '1px solid #444',
              width: '100%',
              marginBottom: '20px',
            }}
          >
            {/* StreamDiffusion */}
            <a
              href="http://localhost:7860"
              target="_self"
              style={{
                color: '#61dafb',
                textDecoration: 'none',
                fontSize: '1.2em',
                padding: '8px 15px',
                borderRadius: '5px',
                transition: 'background-color 0.3s',
              }}
            >
              StreamDiffusion (Webcam)
            </a>

            {/* A1111 Generator */}
            <Link
              to="/a1111"
              style={{
                color: '#61dafb',
                textDecoration: 'none',
                fontSize: '1.2em',
                padding: '8px 15px',
                borderRadius: '5px',
                transition: 'background-color 0.3s',
              }}
            >
              A1111 Generator
            </Link>

            {/* Realtime Txt2Img */}
            <Link
              to="/realtime-txt2img"
              style={{
                color: '#61dafb',
                textDecoration: 'none',
                fontSize: '1.2em',
                padding: '8px 15px',
                borderRadius: '5px',
                transition: 'background-color 0.3s',
              }}
            >
              Realtime Txt2Img
            </Link>

            {/* Video2Video */}
            <Link
              to="/vid2vid"
              style={{
                color: '#61dafb',
                textDecoration: 'none',
                fontSize: '1.2em',
                padding: '8px 15px',
                borderRadius: '5px',
                transition: 'background-color 0.3s',
              }}
            >
              Video2Video
            </Link>
            
            {/* Screen */}
            <Link
              to="/screen"
              style={{
                color: '#61dafb',
                textDecoration: 'none',
                fontSize: '1.2em',
                padding: '8px 15px',
                borderRadius: '5px',
                transition: 'background-color 0.3s',
              }}
            >
              Screen
            </Link>

            {/* Upload */}
            <Link
              to="/upload"
              style={{
                color: '#61dafb',
                textDecoration: 'none',
                fontSize: '1.2em',
                padding: '8px 15px',
                borderRadius: '5px',
                transition: 'background-color 0.3s',
              }}
            >
              Upload
            </Link>
          </nav>

          {/* LOGIN / LOGOUT */}
          {isLoggedIn ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                position: 'absolute',
                top: '20px',
                right: '20px',
              }}
            >
              <p style={{ margin: 0 }}>Welcome, {userName || 'User'}!</p>
              <button
                onClick={handleLogout}
                style={{
                  padding: '8px 15px',
                  borderRadius: '5px',
                  border: 'none',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  cursor: 'pointer',
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                position: 'absolute',
                top: '20px',
                right: '20px',
              }}
            >
              <button
                onClick={() => setShowLogin(true)}
                style={{
                  padding: '8px 15px',
                  borderRadius: '5px',
                  border: 'none',
                  backgroundColor: '#007bff',
                  color: 'white',
                  cursor: 'pointer',
                  marginRight: '10px',
                }}
              >
                Login
              </button>
              <button
                onClick={() => setShowLogin(false)}
                style={{
                  padding: '8px 15px',
                  borderRadius: '5px',
                  border: 'none',
                  backgroundColor: '#28a745',
                  color: 'white',
                  cursor: 'pointer',
                }}
              >
                Register
              </button>
            </div>
          )}
        </header>

        {/* ROUTES */}
        <main>
          <Routes>
            <Route path="/a1111" element={<A1111Generator />} />
            <Route path="/realtime-txt2img" element={<RealtimeTxt2ImgGenerator />} />
            <Route path="/vid2vid" element={<VideoGenerator />} />
            <Route path="/screen" element={<Screen />} />
            <Route path="/upload" element={<Upload />} /> {/* Route ajoutée pour le composant Upload */}

            <Route
              path="/"
              element={
                isLoggedIn ? (
                  <Home userName={userName} />
                ) : showLogin ? (
                  <Login onLoginSuccess={handleLoginSuccess} />
                ) : (
                  <Register onRegisterSuccess={handleRegisterSuccess} />
                )
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
