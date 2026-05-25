"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";

export default function Chatbot() {
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash");
  
  const { messages, append, status, error, isLoading } = useChat();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const lastMessage = messages[messages.length - 1];
  const isThinking = status === 'submitted' || (isLoading && lastMessage?.role === 'user');
  const isError = status === "error" || !!error;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isThinking) return;
    append({
      role: 'user',
      content: text,
    }, {
      body: {
        model: selectedModel,
      }
    });
    setInput("");
  };

  // Auto scroll to bottom of chat when new messages or status changes occur
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '350px',
      height: '500px',
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: 'var(--shadow-lg)',
      zIndex: 1000,
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        background: 'var(--bg3)',
        borderBottom: '1px solid var(--border)',
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        color: 'var(--teal)',
        fontSize: '15px'
      }}>
        Roadmap Assistant
      </div>

      {/* Model Selector Dropdown */}
      <div style={{
        padding: '8px 16px',
        background: 'var(--bg2)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12px'
      }}>
        <span style={{ color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          AI Model
        </span>
        <select 
          style={{
            background: 'var(--bg4)',
            border: '1px solid var(--border2)',
            borderRadius: '6px',
            color: 'var(--text)',
            padding: '4px 8px',
            fontSize: '12px',
            outline: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--font-mono)'
          }}
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          disabled={status === "submitted" || status === "streaming"}
        >
          <option value="gemini-2.5-flash">Gemini 2.5 Flash (Fast)</option>
          <option value="gemini-2.5-pro">Gemini 2.5 Pro (Smart)</option>
          <option value="gemini-3.5-flash">Gemini 3.5 Flash (Latest)</option>
          <option value="gemini-2.0-flash">Gemini 2.0 Flash (Legacy)</option>
        </select>
      </div>
      
      {/* Chat Messages Area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {messages.length === 0 && (
          <div style={{ color: 'var(--text2)', fontSize: '13px', textAlign: 'center', marginTop: '20px' }}>
            Hi! Ask me anything about the roadmap, Node.js, Express, or SQL.
          </div>
        )}
        
        {messages.map(m => (
          <div key={m.id} style={{
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            background: m.role === 'user' ? 'var(--teal-bg2)' : 'var(--bg4)',
            color: m.role === 'user' ? 'var(--teal)' : 'var(--text)',
            padding: '10px 14px',
            borderRadius: 'var(--radius)',
            border: m.role === 'user' ? '1px solid var(--teal-d)' : '1px solid var(--border2)',
            maxWidth: '85%',
            fontSize: '13.5px',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap'
          }}>
            {m.parts.map((part, idx) => {
              if (part.type === 'text') {
                return <span key={idx}>{part.text}</span>;
              }
              if (part.type === 'reasoning') {
                return (
                  <span key={idx} style={{ fontStyle: 'italic', opacity: 0.8, display: 'block', marginBottom: '4px' }}>
                    {part.text}
                  </span>
                );
              }
              return null;
            })}
          </div>
        ))}

        {/* Thinking Indicator */}
        {isThinking && (
          <div className="typing-indicator">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
          </div>
        )}

        {/* Error Alert */}
        {isError && (
          <div className="chatbot-error-message">
            ⚠️ AI Mentor is offline. Please make sure your Gemini API key is configured correctly in `.env` and restart your server.
          </div>
        )}

        {/* Dummy div to scroll to */}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={onSubmit} style={{
        padding: '12px',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg3)',
        display: 'flex',
        gap: '8px'
      }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          disabled={isThinking || status === "streaming"}
          style={{
            flex: 1,
            background: 'var(--bg)',
            border: '1px solid var(--border2)',
            borderRadius: 'var(--radius)',
            padding: '10px 14px',
            color: 'var(--text)',
            fontFamily: 'var(--font-body)',
            fontSize: '13px',
            outline: 'none'
          }}
        />
        <button 
          type="submit" 
          disabled={isThinking || status === "streaming" || !(input || '').trim()}
          style={{
            background: (isThinking || status === "streaming" || !(input || '').trim()) ? 'var(--bg4)' : 'var(--teal-bg2)',
            border: (isThinking || status === "streaming" || !(input || '').trim()) ? '1px solid var(--border2)' : '1px solid var(--teal-d)',
            color: (isThinking || status === "streaming" || !(input || '').trim()) ? 'var(--text3)' : 'var(--teal)',
            padding: '0 16px',
            borderRadius: 'var(--radius)',
            cursor: (isThinking || status === "streaming" || !(input || '').trim()) ? 'default' : 'pointer',
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: '13px',
            transition: 'all .2s'
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
