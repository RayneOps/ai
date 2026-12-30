import React, { useEffect, useState } from 'react';
import api from './api';

interface Task { id: string; title: string; status: string; description: string; }

export const TaskList: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  
  useEffect(() => {
    api.get('/tasks').then(res => setTasks(res.data));
  }, []);

  return (
    <div className="card">
      <h3>Tasks</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr><th>Title</th><th>Description</th><th>Status</th></tr></thead>
        <tbody>
          {tasks.map(t => (
            <tr key={t.id}><td>{t.title}</td><td>{t.description}</td><td>{t.status}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
