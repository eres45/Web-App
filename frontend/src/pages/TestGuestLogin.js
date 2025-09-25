import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const TestGuestLogin = () => {
  const { guestLogin, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleTestGuestLogin = async () => {
    console.log('🧪 Testing guest login...');
    try {
      console.log('📞 Calling guestLogin...');
      const result = await guestLogin();
      console.log('✅ Guest login result:', result);
      console.log('👤 User after login:', user);
      console.log('🔐 Authenticated:', isAuthenticated);
      
      // Navigate after a short delay to see the state change
      setTimeout(() => {
        console.log('🧭 Navigating to dashboard...');
        navigate('/dashboard');
      }, 1000);
    } catch (error) {
      console.error('💥 Test guest login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full space-y-4 p-8 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold text-center">Guest Login Test</h1>
        
        <div className="space-y-2">
          <p><strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
          <p><strong>User:</strong> {user ? user.name : 'None'}</p>
        </div>
        
        <button
          onClick={handleTestGuestLogin}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
        >
          🧪 Test Guest Login
        </button>
        
        <button
          onClick={() => navigate('/login')}
          className="w-full bg-gray-600 text-white py-2 px-4 rounded hover:bg-gray-700"
        >
          ← Back to Login
        </button>
      </div>
    </div>
  );
};

export default TestGuestLogin;
