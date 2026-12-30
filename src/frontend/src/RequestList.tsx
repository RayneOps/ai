import React, { useEffect, useState } from 'react';
import api from './api';

interface Request { id: string; title: string; status: string; category: string; }

export const RequestList: React.FC = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  
  useEffect(() => {
    api.get('/requests').then(res => setRequests(res.data));
  }, []);

  return (
    <div className="card">
      <h3>Requests</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr><th>Title</th><th>Category</th><th>Status</th></tr></thead>
        <tbody>
          {requests.map(r => (
            <tr key={r.id}><td>{r.title}</td><td>{r.category}</td><td>{r.status}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
