import React, { useState } from 'react';
import api from './api';

export const AssistantInterface: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const askAssistant = async () => {
    try {
      const res = await api.post('/assistant/ask', { question });
      setAnswer(res.data.answer);
    } catch (e) {
      setAnswer("Error asking assistant.");
    }
  };

  return (
    <div className="card">
      <h3>AI Assistant</h3>
      <input type="text" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question..." style={{width: '80%'}} />
      <button onClick={askAssistant}>Ask</button>
      <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#eef' }}>
        <strong>Answer:</strong> {answer}
      </div>
    </div>
  );
};
