import React, { useState, useEffect } from 'react';
import LinkTable from '../components/LinkTable';
import LinkModal from '../components/LinkModal';
import '../styles/Dashboard.css';

const API_BASE = import.meta.env.DEV ? 'http://localhost:5000' : '';

function Dashboard({ navigateTo }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch links on component mount
  useEffect(() => {
    fetchLinks();
    // Auto-refresh links every 5 seconds to show updated click counts
    const interval = setInterval(fetchLinks, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchLinks = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/api/links`);
      if (!response.ok) throw new Error('Failed to fetch links');
      const data = await response.json();
      setLinks(data);
    } catch (err) {
      setError(err.message || 'Failed to load links');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLink = async ({ url, code }) => {
    try {
      const response = await fetch(`${API_BASE}/api/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, code }),
      });

      if (response.status === 409) {
        throw new Error('Code already exists. Please try another.');
      }
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create link');
      }

      const newLink = await response.json();
      setLinks([newLink, ...links]);
      setSuccessMessage(`Link created: ${newLink.code}`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteLink = async (code) => {
    try {
      const response = await fetch(`${API_BASE}/api/links/${code}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete link');

      setLinks(links.filter((link) => link.code !== code));
      setSuccessMessage(`Link "${code}" deleted`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <button className="button-primary" onClick={() => setModalOpen(true)}>
          + Create New Link
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {successMessage && <div className="success-banner">{successMessage}</div>}

      {loading ? (
        <div className="loading-state">Loading your links...</div>
      ) : (
        <LinkTable
          links={links}
          onDelete={handleDeleteLink}
          onViewStats={(code) => navigateTo(`/code/${code}`)}
        />
      )}

      <LinkModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateLink}
      />
    </div>
  );
}

export default Dashboard;
