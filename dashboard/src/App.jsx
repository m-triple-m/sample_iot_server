import React, { useState, useEffect, useRef } from 'react';
import mqtt from 'mqtt';
import { Activity, Users, MessageSquare, Terminal, Wifi, WifiOff } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState([]);
  const [clients, setClients] = useState(new Set());
  const [status, setStatus] = useState('disconnected');
  const scrollRef = useRef(null);

  useEffect(() => {
    // Connect to the MQTT broker over WebSockets
    // Note: In a production app, this would be an environment variable
    const client = mqtt.connect('ws://localhost:8888');

    client.on('connect', () => {
      console.log('Connected to MQTT Broker');
      setStatus('connected');
      client.subscribe('#'); // Subscribe to all topics
    });

    client.on('message', (topic, payload, packet) => {
      const newMessage = {
        id: Date.now() + Math.random(),
        topic,
        payload: payload.toString(),
        time: new Date().toLocaleTimeString(),
      };

      setMessages(prev => [newMessage, ...prev].slice(0, 50));
      
      // Basic client tracking (simulated since we only get topic publish info here)
      // Real client tracking would come from broker events if we had an API
    });

    client.on('error', (err) => {
      console.error('MQTT Connection Error:', err);
      setStatus('error');
    });

    client.on('close', () => {
      setStatus('disconnected');
    });

    return () => client.end();
  }, []);

  return (
    <div className="app-container">
      <header>
        <div className="title-group">
          <h1>IoT Server Monitor</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Real-time MQTT Broker Statistics</p>
        </div>
        <div className="status-badge">
          {status === 'connected' ? <Wifi className="status-indicator connected" size={16} /> : <WifiOff className="status-indicator" size={16} />}
          <span>Broker Status: <strong style={{ color: status === 'connected' ? 'var(--success)' : '#ef4444' }}>{status.toUpperCase()}</strong></span>
        </div>
      </header>

      <main className="dashboard-grid">
        {/* Left Panel: Clients (Simulated placeholders for now) */}
        <div className="panel">
          <div className="panel-header">
            <Users size={20} color="var(--accent)" />
            <span>Active Clients</span>
          </div>
          <div className="client-list">
            <div className="client-item">
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(45deg, #6366f1, #8b5cf6)', opacity: 0.5 }}></div>
              <div>
                <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>Dashboard_Web_Client</p>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Protocol: MQTT over WS</p>
              </div>
            </div>
            {/* If we had a mechanism to list clients from aedes via a REST API, we'd list them here */}
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textAlign: 'center', marginTop: '1rem', fontStyle: 'italic' }}>
              Monitoring live traffic...
            </p>
          </div>
        </div>

        {/* Right Panel: Message Stream */}
        <div className="panel">
          <div className="panel-header" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Terminal size={20} color="var(--accent)" />
              <span>Message Live Feed</span>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{messages.length} messages cached</span>
          </div>
          
          <div className="message-list" ref={scrollRef}>
            {messages.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
                <Activity size={48} style={{ marginBottom: '1rem' }} />
                <p>Waiting for data on topics...</p>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className="message-item">
                  <div className="message-meta">
                    <span className="message-topic">{msg.topic}</span>
                    <span>{msg.time}</span>
                  </div>
                  <div className="message-payload">
                    {msg.payload}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
