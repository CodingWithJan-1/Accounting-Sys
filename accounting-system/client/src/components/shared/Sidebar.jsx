import React from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const Sidebar = () => {
  const { user } = useAuth();

  return (
    <div className="bg-gray-900 text-white h-auto p-6 shadow-lg mt-16 ">
      <h2 className="text-xl font-bold mb-6">Navigation</h2>
      <ul className="space-y-4">
        {/* Dashboard */}
        <li>
          <Link
            to={user?.role === 'admin' ? '/admin-dashboard' : '/accountant-dashboard'}
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            📊 Dashboard
          </Link>
        </li>

        {/* Manage Users (Admin Only) */}
        {user?.role === 'admin' && (
          <li>
            <Link
              to="/manage-users"
              className="block text-lg hover:text-indigo-400 transition-colors"
            >
              👥 Manage Users
            </Link>
          </li>
        )}

        {/* Chart of Accounts */}
        <li>
          <Link
            to="/chart-of-accounts"
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            📋 Chart of Accounts
          </Link>
        </li>

        {/* Vouchers */}
        <li>
          <Link
            to="/vouchers"
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            💸 Vouchers
          </Link>
        </li>

        {/* Journal Entries */}
        <li>
          <Link
            to="/journal-entries"
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            📘 Journal Entries
          </Link>
        </li>
        <li>
          <Link
            to="/general-ledger"
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            🧾 General Ledger
          </Link>
        </li>
        <li>
          <Link
            to="/trial-balance"
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            📑 Trial Balance
          </Link>
        </li>
        <li>
          <Link
            to="/adjusting-entries"
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            🔧 Adjusting Entries
          </Link>
        </li>
        {/* Reports */}
        <li>
          <Link
            to="/reports"
            className="block text-lg hover:text-indigo-400 transition-colors"
          >
            📊 Reports
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;