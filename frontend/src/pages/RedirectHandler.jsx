import React, { useEffect } from 'react';

function RedirectHandler() {
  useEffect(() => {
    // Extract the short code from the URL path
    const code = window.location.pathname.slice(1); // Remove leading '/'
    
    // Redirect to the backend endpoint which will handle click tracking
    const backendUrl = import.meta.env.DEV 
      ? `http://localhost:5000/${code}` 
      : `/${code}`;
    
    window.location.href = backendUrl;
  }, []);

  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <p>Redirecting...</p>
    </div>
  );
}

export default RedirectHandler;
