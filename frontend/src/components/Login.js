// frontend/src/components/Login.js
import React, { useState } from 'react';
import axios from 'axios'; // Import axios

// Accept onLoginSuccess as a prop
function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();

    try {
      // Send login data to your backend
      const response = await axios.post('http://localhost:5000/api/users/login', {
        email,
        password,
      });

      console.log('Login successful:', response.data);
      alert('Login successful!');

      // --- CRUCIAL: Store the JWT token ---
      localStorage.setItem('userToken', response.data.token); // Store the token
      // You can also store user info like username, email if needed:
      localStorage.setItem('userData', JSON.stringify({
          _id: response.data._id,
          username: response.data.username,
          email: response.data.email
      }));

      // --- NEW: Call the onLoginSuccess prop function ---
      if (onLoginSuccess) {
        onLoginSuccess();
      }

      setEmail('');
      setPassword('');
    } catch (error) {
      console.error('Login error:', error.response ? error.response.data : error.message);
      alert('Login failed: ' + (error.response ? error.response.data.message : error.message));
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <h2>Login</h2>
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
      <button type="submit">Login</button>
    </form>
  );
}

export default Login;