import { useState } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');

  const handleScan = async () => {
    if (!url) return;
    
    setLoading(true);
    setSummary('');

    try {
      // Send the URL to the backend we just built!
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${API_URL}/api/analyze`, {
        url: url
      });

      // Show the AI summary on the screen
      setSummary(response.data.summary);
      
    } catch (error) {
      console.error(error);
      setSummary("Error: Failed to analyze repository. Make sure the backend is running!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🚀 DevInsight AI Scanner</h1>
      <p>Paste a GitHub URL below to have the Gemini AI analyze the architecture.</p>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input 
          type="text" 
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com/facebook/react"
          style={{ flex: 1, padding: '10px', fontSize: '16px' }}
        />
        <button 
          onClick={handleScan} 
          disabled={loading}
          style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#646cff', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          {loading ? 'Scanning...' : 'Analyze Codebase'}
        </button>
      </div>

      {loading && <p style={{ color: '#646cff', fontWeight: 'bold' }}>Downloading code and asking Gemini to analyze... Please wait!</p>}

      {summary && (
        <div style={{ backgroundColor: '#1e1e1e', color: '#fff', padding: '30px', borderRadius: '12px', marginTop: '20px', lineHeight: '1.6' }}>
          <h2 style={{ marginTop: 0, color: '#646cff', borderBottom: '1px solid #333', paddingBottom: '10px' }}>AI Analysis Summary</h2>
          <div style={{ fontSize: '16px' }}>
            <ReactMarkdown>{summary}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
