import React from 'react';
import { Link, Outlet } from 'react-router-dom';

export const Layout: React.FC = () => (
  <div>
    <nav className="nav">
      <Link to="/" style={{ color: 'white', marginRight: '1rem' }}>Dashboard</Link>
      <Link to="/requests" style={{ color: 'white', marginRight: '1rem' }}>Requests</Link>
      <Link to="/tasks" style={{ color: 'white', marginRight: '1rem' }}>Tasks</Link>
      <Link to="/knowledge" style={{ color: 'white', marginRight: '1rem' }}>Knowledge</Link>
      <Link to="/assistant" style={{ color: 'white' }}>Assistant</Link>
    </nav>
    <Outlet />
  </div>
);
