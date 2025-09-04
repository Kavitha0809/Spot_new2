import React, { useEffect } from 'react';

const ApiTest = () => {
  useEffect(() => {
    console.log('=== API TEST DEBUG ===');
    console.log('Environment variables:', import.meta.env);
    console.log('VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
    
    // Test the API client directly
    import('../services/apiclient').then((module) => {
      console.log('API Client loaded');
      // Test a simple fetch to see the URL
      const testUrl = 'http://localhost:5001/api/SpotAward/test';
      console.log('Testing fetch to:', testUrl);
      
      fetch(testUrl)
        .then(() => console.log('Fetch successful (or at least attempted)'))
        .catch((err) => {
          console.log('Fetch error (expected):', err.message);
          if (err.message.includes('ERR_CONNECTION_REFUSED')) {
            console.log('✅ GOOD: API call went to external server (connection refused is expected)');
          } else {
            console.log('❌ BAD: API call might be going to wrong place');
          }
        });
    });
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>API Testing Debug Page</h2>
      <p>Check the browser console for API debugging information.</p>
      <div style={{ 
        background: '#f0f9ff', 
        padding: 16, 
        borderRadius: 8, 
        border: '1px solid #bae6fd',
        marginTop: 16
      }}>
        <h3>What to look for in console:</h3>
        <ul>
          <li>✅ <strong>API Base URL: http://localhost:5001</strong></li>
          <li>✅ <strong>Fetch error: ERR_CONNECTION_REFUSED</strong> (means it's hitting external server)</li>
          <li>❌ <strong>No React Router errors about /api/ routes</strong></li>
        </ul>
      </div>
    </div>
  );
};

export default ApiTest;
