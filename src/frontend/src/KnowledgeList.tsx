import React, { useEffect, useState } from 'react';
import api from './api';

interface KBItem { id: string; title: string; category: string; content: string; }

export const KnowledgeList: React.FC = () => {
  const [items, setItems] = useState<KBItem[]>([]);
  
  useEffect(() => {
    api.get('/knowledge').then(res => setItems(res.data));
  }, []);

  return (
    <div className="card">
      <h3>Knowledge Base</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr><th>Title</th><th>Category</th></tr></thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}><td>{item.title}</td><td>{item.category}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
