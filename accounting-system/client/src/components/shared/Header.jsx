import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const Header = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout(); // Clear user data and token
    navigate('/login'); // Redirect to login page
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-linear-to-r from-indigo-500 to-blue-600 text-white flex justify-between items-center px-6 shadow-md z-50">
      <h1 className="text-lg sm:text-2xl font-bold">Automated Accounting Cycle System</h1>
      <div className="flex items-center gap-4">
        <button className="bg-white text-indigo-600 px-4 py-2 rounded-lg shadow-md hover:bg-gray-200">
          My Account
        </button>
        <button
          onClick={handleLogout}
          className="bg-white text-indigo-600 px-4 py-2 rounded-lg shadow-md hover:bg-gray-200"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;