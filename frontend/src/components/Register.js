// frontend/src/components/Register.js
import React, { useState } from 'react';
import axios from 'axios'; // Import axios

// Accept onRegisterSuccess as a prop
function Register({ onRegisterSuccess }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();

    try {
      // Send registration data to your backend
      const response = await axios.post('http://localhost:5000/api/users', {
        username,
        email,
        password,
      });

      console.log('Registration successful:', response.data);
      alert('Registration successful! You can now log in.');

      // --- NEW: Call the onRegisterSuccess prop function ---
      if (onRegisterSuccess) {
        onRegisterSuccess();
      }

      setUsername('');
      setEmail('');
      setPassword('');
    } catch (error) {
      console.error('Registration error:', error.response ? error.response.data : error.message);
      alert('Registration failed: ' + (error.response ? error.response.data.message : error.message));
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <h2>Register</h2>
      <div>
        <label>Username:</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>
      <div>
        <label>Email:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label>Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <button type="submit">Register</button>
    </form>
  );
}

export default Register;