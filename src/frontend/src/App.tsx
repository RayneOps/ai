import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Login } from './Login';
import { Layout } from './Layout';
import { RequestList } from './RequestList';
import { TaskList } from './TaskList';
import { KnowledgeList } from './KnowledgeList';
import { AssistantInterface } from './AssistantInterface';
import './App.css';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  if (!isAuthenticated) return <Login onLogin={() => setIsAuthenticated(true)} />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<div className="card"><h2>Dashboard</h2><p>Welcome back.</p></div>} />
          <Route path="requests" element={<RequestList />} />
          <Route path="tasks" element={<TaskList />} />
          <Route path="knowledge" element={<KnowledgeList />} />
          <Route path="assistant" element={<AssistantInterface />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
