import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const App = () => {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // --- Admin Stats (Income & Users) ---
  const [userCount, setUserCount] = useState(Number(localStorage.getItem('totalUsers')) || 0);
  const incomePerUser = 0.05; // फर्ज करें 1 यूजर से $0.05 कमाई हो रही है

  const askAI = async () => {
    if (!input) return;
    setLoading(true);
    try {
      // Vercel par hum API Key 'Environment Variables' mein dalenge
      const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(input);
      const text = await result.response.text();
      
      setResponse(text);
      // User count update karein (Local storage for tracking)
      const newCount = userCount + 1;
      setUserCount(newCount);
      localStorage.setItem('totalUsers', newCount.toString());
      
    } catch (error) {
      setResponse("Error: API Key check karein ya internet connect karein.");
    }
    setLoading(false);
  };

  const loginAdmin = () => {
    const pass = prompt("Enter Admin Secret Password:");
    if (pass === "admin123") { // Aap ye password change kar sakte hain
      setIsAdmin(true);
    } else {
      alert("Ghalat Password!");
    }
  };

  // --- Admin Panel View ---
  if (isAdmin) {
    return (
      <div style={{ padding: '40px', fontFamily: 'sans-serif', backgroundColor: '#111', color: '#fff', minHeight: '100vh' }}>
        <h1 style={{ color: '#4ade80' }}>🛡️ Professional Admin Dashboard</h1>
        <hr />
        <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
          <div style={{ padding: '20px', border: '1px solid #333', borderRadius: '10px', flex: 1 }}>
            <h3>Total Users (Usage)</h3>
            <p style={{ fontSize: '30px', fontWeight: 'bold' }}>{userCount}</p>
          </div>
          <div style={{ padding: '20px', border: '1px solid #333', borderRadius: '10px', flex: 1 }}>
            <h3>Total Estimated Income</h3>
            <p style={{ fontSize: '30px', fontWeight: 'bold', color: '#4ade80' }}>${(userCount * incomePerUser).toFixed(2)}</p>
          </div>
        </div>
        <button onClick={() => setIsAdmin(false)} style={{ marginTop: '20px', padding: '10px 20px', cursor: 'pointer' }}>Back to Tool</button>
      </div>
    );
  }

  // --- User Tool View ---
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto', fontFamily: 'Arial' }}>
      <h1 style={{ textAlign: 'center' }}>Universal AI Orchestrator</h1>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input 
          style={{ flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="Apna sawal likhein..." 
        />
        <button onClick={askAI} disabled={loading} style={{ padding: '10px 20px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          {loading ? "Thinking..." : "Ask AI"}
        </button>
      </div>
      
      {response && (
        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '10px', borderLeft: '5px solid #007bff' }}>
          <strong>AI Ka Jawab:</strong>
          <p style={{ whiteSpace: 'pre-wrap' }}>{response}</p>
        </div>
      )}

      {/* Hidden Admin Button */}
      <footer style={{ marginTop: '100px', textAlign: 'center' }}>
        <button onClick={loginAdmin} style={{ background: 'none', border: 'none', color: '#eee', cursor: 'pointer', fontSize: '10px' }}>Admin Login</button>
      </footer>
    </div>
  );
};

export default App;
