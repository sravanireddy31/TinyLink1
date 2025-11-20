import React, { useState, useEffect } from 'react';
import '../styles/StatsPage.css';

const API_BASE = import.meta.env.DEV ? 'http://localhost:5000' : '';

function StatsPage({ code, navigateTo }) {
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
    // Auto-refresh stats every 3 seconds to show updated click counts
    const interval = setInterval(fetchStats, 3000);
    return () => clearInterval(interval);
  }, [code]);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/api/links/${code}`);
      if (!response.ok) throw new Error('Link not found');
      const data = await response.json();
      setLink(data);
    } catch (err) {
      setError(err.message || 'Failed to load link stats');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) {
    return <div className="stats-container"><div className="loading-state">Loading...</div></div>;
  }

  if (error) {
    return (
      <div className="stats-container">
        <div className="error-state">
          <p>{error}</p>
          <button className="button-primary" onClick={() => navigateTo('/')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!link) {
    return (
      <div className="stats-container">
        <div className="error-state">
          <p>Link not found</p>
          <button className="button-primary" onClick={() => navigateTo('/')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-container">
      <button className="back-button" onClick={() => navigateTo('/')}>
        ← Back to Dashboard
      </button>

      <div className="stats-card">
        <h1>Link Statistics: {link.code}</h1>

        <div className="stats-grid">
          <div className="stat-item">
            <label>Short Code</label>
            <div className="stat-value-with-copy">
              <code className="stat-code">{link.code}</code>
              <button
                className="copy-button-large"
                onClick={() => copyToClipboard(link.shortUrl)}
              >
                📋 Copy URL
              </button>
            </div>
          </div>

          <div className="stat-item full-width">
            <label>Target URL</label>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="stat-url"
            >
              {link.url}
            </a>
          </div>

          <div className="stat-item">
            <label>Total Clicks</label>
            <div className="stat-value large-number">{link.totalClicks}</div>
          </div>

          <div className="stat-item">
            <label>Created At</label>
            <div className="stat-value">{formatDateTime(link.createdAt)}</div>
          </div>

          <div className="stat-item">
            <label>Last Clicked</label>
            <div className="stat-value">
              {link.lastClicked ? formatDateTime(link.lastClicked) : '—'}
            </div>
          </div>

          <div className="stat-item">
            <label>Short URL</label>
            <div className="stat-value-with-copy">
              <code className="stat-short-url">{link.shortUrl}</code>
              <button
                className="copy-button-small"
                onClick={() => copyToClipboard(link.shortUrl)}
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString();
}

export default StatsPage;
