import React, { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import Header from '../components/shared/Header';
import Footer from '../components/shared/Footer';

const AccountantDashboard = () => {
  const [accountantName, setAccountantName] = useState('John Doe'); // Replace with dynamic user data
  const [currentPeriod, setCurrentPeriod] = useState('March 2025'); // Replace with dynamic period data
  const [recentVouchers, setRecentVouchers] = useState([]);
  const [pendingActions, setPendingActions] = useState({
    vouchersAwaitingApproval: 0,
    unpostedJournalEntries: 0,
    trialBalanceIssues: false,
  });

  useEffect(() => {
    // Fetch recent vouchers (if needed in the future)
    const fetchRecentVouchers = async () => {
      try {
        // Placeholder for future API call
        setRecentVouchers([]);
      } catch (err) {
        console.error('Error fetching recent vouchers:', err);
      }
    };

    // Fetch pending actions (if needed in the future)
    const fetchPendingActions = async () => {
      try {
        // Placeholder for future API call
        setPendingActions({
          vouchersAwaitingApproval: 0,
          unpostedJournalEntries: 0,
          trialBalanceIssues: false,
        });
      } catch (err) {
        console.error('Error fetching pending actions:', err);
      }
    };

    fetchRecentVouchers();
    fetchPendingActions();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 p-6 bg-gray-100">
          {/* Welcome Section */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Welcome back, {accountantName}!</h1>
            <p className="text-lg text-gray-600">For {currentPeriod}</p>
          </div>

          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-white shadow-md rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-800">💵 Total Cash Balance</h2>
              <p className="text-2xl font-bold text-green-600">$0.00</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-800">📈 Total Revenue</h2>
              <p className="text-2xl font-bold text-blue-600">$0.00</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-800">💸 Total Expenses</h2>
              <p className="text-2xl font-bold text-red-600">$0.00</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-800">📊 Net Income</h2>
              <p className="text-2xl font-bold text-green-600">$0.00</p>
            </div>
          </div>

          {/* Recent Transactions / Vouchers */}
          <div className="bg-white shadow-md rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">🧾 Recent Vouchers</h2>
            {recentVouchers.length === 0 ? (
              <p className="text-gray-600">No recent vouchers found.</p>
            ) : (
              <table className="table-auto w-full text-left border-collapse">
                <thead className="bg-gray-200 text-gray-700">
                  <tr>
                    <th className="px-6 py-3 border-b">Voucher Number</th>
                    <th className="px-6 py-3 border-b">Type</th>
                    <th className="px-6 py-3 border-b">Date Issued</th>
                    <th className="px-6 py-3 border-b">Payee</th>
                    <th className="px-6 py-3 border-b">Total Amount</th>
                    <th className="px-6 py-3 border-b">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentVouchers.map((voucher, index) => (
                    <tr
                      key={voucher.id}
                      className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                    >
                      <td className="px-6 py-4 border-b">{voucher.voucher_number}</td>
                      <td className="px-6 py-4 border-b">{voucher.voucher_type}</td>
                      <td className="px-6 py-4 border-b">{voucher.date_issued}</td>
                      <td className="px-6 py-4 border-b">{voucher.payee}</td>
                      <td className="px-6 py-4 border-b">${voucher.total_amount.toFixed(2)}</td>
                      <td className="px-6 py-4 border-b">{voucher.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Quick Access Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div className="bg-white shadow-md rounded-lg p-4 hover:shadow-lg transition-shadow">
              <h2 className="text-lg font-semibold text-gray-800">📁 Manage Chart of Accounts</h2>
              <a href="/chart-of-accounts" className="text-blue-500 hover:underline">
                Go to Chart of Accounts →
              </a>
            </div>
            <div className="bg-white shadow-md rounded-lg p-4 hover:shadow-lg transition-shadow">
              <h2 className="text-lg font-semibold text-gray-800">🧾 Manage Vouchers</h2>
              <a href="/vouchers" className="text-blue-500 hover:underline">
                Go to Vouchers →
              </a>
            </div>
            <div className="bg-white shadow-md rounded-lg p-4 hover:shadow-lg transition-shadow">
              <h2 className="text-lg font-semibold text-gray-800">📘 General Ledger</h2>
              <a href="/general-ledger" className="text-blue-500 hover:underline">
                Go to General Ledger →
              </a>
            </div>
          </div>

          {/* Reminders / Pending Actions */}
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">⚠️ Reminders</h2>
            <ul className="list-disc pl-6 text-gray-600">
              <li>{pendingActions.vouchersAwaitingApproval} vouchers awaiting approval</li>
              <li>{pendingActions.unpostedJournalEntries} journal entries not yet posted to the ledger</li>
              {pendingActions.trialBalanceIssues && <li>Trial Balance not balanced — check entries</li>}
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AccountantDashboard;