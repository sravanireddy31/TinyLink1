import React from 'react';
import '../styles/Modal.css';

function LinkModal({ isOpen, onClose, onSubmit, initialData = null }) {
  const [url, setUrl] = React.useState(initialData?.url || '');
  const [code, setCode] = React.useState(initialData?.code || '');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit({ url, code: code || undefined });
      setUrl('');
      setCode('');
      onClose();
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Short Link</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="url">Target URL *</label>
            <input
              id="url"
              type="url"
              placeholder="https://example.com/very-long-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="code">Custom Code (optional)</label>
            <input
              id="code"
              type="text"
              placeholder="docs (6-8 alphanumeric characters)"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              pattern="[A-Za-z0-9]{6,8}"
              disabled={loading}
            />
            <small>Leave blank to auto-generate</small>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading} className="button-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="button-primary">
              {loading ? 'Creating...' : 'Create Link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LinkModal;
