import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import StatsPage from './pages/StatsPage';
import RedirectHandler from './pages/RedirectHandler';
import Header from './components/Header';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('/');
  const [loading, setLoading] = useState(false);

  // Simple router based on pathname
  useEffect(() => {
    const handlePathChange = () => {
      const path = window.location.pathname;
      setCurrentPage(path);
    };

    window.addEventListener('popstate', handlePathChange);
    return () => window.removeEventListener('popstate', handlePathChange);
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPage(path);
  };

  // Determine which page to render
  let content;
  if (currentPage === '/') {
    content = <Dashboard navigateTo={navigateTo} />;
  } else if (currentPage.startsWith('/code/')) {
    const code = currentPage.substring(6); // Remove '/code/' prefix
    content = <StatsPage code={code} navigateTo={navigateTo} />;
  } else {
    // For actual redirects, we don't render anything as the backend handles it
    content = <RedirectHandler />;
  }

  return (
    <div className="app">
      <Header navigateTo={navigateTo} />
      <main className="main-content">{content}</main>
      <footer className="footer">
        <p>&copy; 2025 TinyLink. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
