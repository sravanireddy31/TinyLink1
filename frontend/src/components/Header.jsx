import React from 'react';
import '../styles/Header.css';

function Header({ navigateTo }) {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" onClick={() => navigateTo('/')} style={{ cursor: 'pointer' }}>
          🔗 TinyLink
        </div>
        <nav className="nav">
          <button className="nav-button" onClick={() => navigateTo('/')}>
            Dashboard
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Header;
