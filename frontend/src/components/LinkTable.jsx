import React from 'react';
import '../styles/LinkTable.css';

function LinkTable({ links, onDelete, onViewStats }) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortBy, setSortBy] = React.useState('createdAt');

  // Filter links
  const filteredLinks = links.filter(
    (link) =>
      link.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort links
  const sortedLinks = [...filteredLinks].sort((a, b) => {
    switch (sortBy) {
      case 'code':
        return a.code.localeCompare(b.code);
      case 'clicks':
        return b.totalClicks - a.totalClicks;
      case 'createdAt':
        return new Date(b.createdAt) - new Date(a.createdAt);
      default:
        return 0;
    }
  });

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (links.length === 0) {
    return (
      <div className="empty-state">
        <p>No links yet. Create your first short link!</p>
      </div>
    );
  }

  return (
    <div className="link-table-container">
      <div className="table-controls">
        <input
          type="text"
          placeholder="Search by code or URL..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="sort-select"
        >
          <option value="createdAt">Sort by Date</option>
          <option value="code">Sort by Code</option>
          <option value="clicks">Sort by Clicks</option>
        </select>
      </div>

      <div className="table-wrapper">
        <table className="links-table">
          <thead>
            <tr>
              <th>Short Code</th>
              <th>Target URL</th>
              <th>Clicks</th>
              <th>Last Clicked</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedLinks.map((link) => (
              <tr key={link.code}>
                <td className="code-cell">
                  <a 
                    href={`http://localhost:5000/${link.code}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="code-link"
                  >
                    <code>{link.code}</code>
                  </a>
                  <button
                    className="copy-button"
                    onClick={() => copyToClipboard(link.shortUrl)}
                    title="Copy short URL"
                  >
                    📋
                  </button>
                </td>
                <td className="url-cell" title={link.url}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {truncateUrl(link.url, 40)}
                  </a>
                </td>
                <td className="clicks-cell">{link.totalClicks}</td>
                <td className="date-cell">
                  {link.lastClicked ? formatDate(link.lastClicked) : '—'}
                </td>
                <td className="actions-cell">
                  <button
                    className="button-secondary"
                    onClick={() => onViewStats(link.code)}
                  >
                    Stats
                  </button>
                  <button
                    className="button-danger"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete link "${link.code}"? This action cannot be undone.`
                        )
                      ) {
                        onDelete(link.code);
                      }
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <p>Showing {sortedLinks.length} of {links.length} links</p>
      </div>
    </div>
  );
}

function truncateUrl(url, maxLength) {
  if (url.length <= maxLength) return url;
  return url.substring(0, maxLength - 3) + '...';
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default LinkTable;
