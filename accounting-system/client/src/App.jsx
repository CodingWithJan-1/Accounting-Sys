import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ManageUsers from './components/adminFeatures/ManageUsers.jsx';
import ChartOfAccounts from './pages/ChartOfAccounts.jsx';
import AccountantDashboard from './pages/AccountantDashboard';
import Vouchers from './pages/Vouchers';
import JournalEntries from './pages/JournalEntries'; // Import JournalEntries component
import GeneralLedger from './pages/GeneralLedger'; // Add General Ledger import
import TrialBalance from './pages/TrialBalance'; // Add Trial Balance import
import AdjustingEntries from './pages/AdjustingEntries'; // Add Adjusting Entries import

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/accountant-dashboard" element={<AccountantDashboard />} />
        <Route path="/manage-users" element={<ManageUsers />} />
        <Route path="/chart-of-accounts" element={<ChartOfAccounts />} />
        <Route path="/general-ledger" element={<GeneralLedger />} />
        <Route path="/vouchers" element={<Vouchers />} />
        <Route path="/journal-entries" element={<JournalEntries />} /> {/* Add Journal Entries route */}
        <Route path="/trial-balance" element={<TrialBalance />} />
        <Route path="/adjusting-entries" element={<AdjustingEntries />} /> {/* Add Adjusting Entries route */}
        {/* Redirect to /login if no route matches */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;