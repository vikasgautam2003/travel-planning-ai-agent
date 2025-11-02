'use client';

import React, { useState } from 'react';

async function streamChatResponse(userQuery, setMessage) {
  setMessage("Thinking...");
  const API_ROUTE = "/api/chat";

  try {
    const response = await fetch(API_ROUTE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: [{ role: 'user', content: userQuery }] }),
    });

    if (!response.ok || !response.body) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let streamingText = "";
    setMessage("");

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      streamingText += chunk;
      setMessage(streamingText);
    }
  } catch (error) {
    console.error("Stream fetch error:", error);
    setMessage(`Error: Could not process request. ${error.message}`);
  }
}

export default function ChatComponent() {
  const [input, setInput] = useState('');
  const [currentMessage, setCurrentMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setIsLoading(true);
    setInput('');
    setHistory(prev => [...prev, { role: 'user', content: userMessage }]);

    streamChatResponse(userMessage, setCurrentMessage)
      .then(() => {
        setHistory(prev => [...prev, { role: 'ai', content: currentMessage }]);
        setCurrentMessage('');
      })
      .catch(console.error)
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h1>Gemini Navigator: Travel Planner</h1>
      <div style={{ height: '400px', overflowY: 'scroll', border: '1px solid #eee', padding: '10px', marginBottom: '10px' }}>
        {history.map((msg, index) => (
          <div key={index} style={{ marginBottom: '10px' }}>
            <strong>{msg.role === 'user' ? 'You' : 'Agent'}:</strong> 
            <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
          </div>
        ))}

        {currentMessage && (
          <div style={{ marginBottom: '10px', borderLeft: '3px solid blue', paddingLeft: '10px' }}>
            <strong>Agent:</strong> 
            <span style={{ whiteSpace: 'pre-wrap' }}>{currentMessage}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g., Plan a 5-day trip to Rome next July"
          disabled={isLoading}
          style={{ flexGrow: 1, padding: '10px', marginRight: '10px' }}
        />
        <button type="submit" disabled={isLoading} style={{ padding: '10px' }}>
          {isLoading ? 'Planning...' : 'Ask Agent'}
        </button>
      </form>
      <p style={{ marginTop: '5px', fontSize: 'small', color: isLoading ? 'orange' : 'green' }}>
        Status: {isLoading ? 'Agent is reasoning and executing tools...' : 'Ready'}
      </p>
    </div>
  );
}
