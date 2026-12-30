import React, { useState } from 'react';
import api from './api';

export const Login: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  
  const handleLogin = async () => {
    try {
      const response = await api.post('/login', { email, password: 'password' });
      localStorage.setItem('token', response.data.token);
      onLogin();
    } catch (e) {
      alert('Login failed');
    }
  };

  return (
    <div className="card">
      <h2>Login</h2>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
};
