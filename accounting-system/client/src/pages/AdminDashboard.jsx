import React, { useState } from 'react';
import Header from '../components/shared/Header';
import Footer from '../components/shared/Footer';
import Sidebar from '../components/shared/Sidebar';
import axios from '../services/api';

const AdminDashboard = () => {
  const [showModal, setShowModal] = useState(false); // Modal visibility state
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'user' }); // New user form state
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewUser({ ...newUser, [name]: value });
  };

  // Handle adding a new user
  const handleAddUser = async () => {
    try {
      const response = await axios.post('/api/auth/register', newUser); // Ensure newUser contains the password
      setSuccess('User added successfully!');
      setShowModal(false); // Close modal after successful addition
      setNewUser({ username: '', email: '', password: '', role: 'user' }); // Reset form
    } catch (err) {
      setError('Failed to add user');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <Header />

      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-white shadow-md rounded-2xl p-6">
              <h2 className="text-lg font-bold">Total Users</h2>
              <p className="text-3xl font-bold text-indigo-600">120</p>
            </div>
            <div className="bg-white shadow-md rounded-2xl p-6">
              <h2 className="text-lg font-bold">Total Transactions</h2>
              <p className="text-3xl font-bold text-indigo-600">450</p>
            </div>
            <div className="bg-white shadow-md rounded-2xl p-6">
              <h2 className="text-lg font-bold">Total Income</h2>
              <p className="text-3xl font-bold text-green-600">$25,000</p>
            </div>
            <div className="bg-white shadow-md rounded-2xl p-6">
              <h2 className="text-lg font-bold">Total Expenses</h2>
              <p className="text-3xl font-bold text-red-600">$10,000</p>
            </div>
          </div>

          {/* Recent Activity Table */}
          <div className="bg-white shadow-md rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-bold mb-4">Recent Activity</h2>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="py-2 px-4">Date</th>
                  <th className="py-2 px-4">Description</th>
                  <th className="py-2 px-4">Type</th>
                  <th className="py-2 px-4">Amount</th>
                  <th className="py-2 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b hover:bg-gray-100">
                  <td className="py-2 px-4">2025-11-04</td>
                  <td className="py-2 px-4">Invoice Payment</td>
                  <td className="py-2 px-4">Income</td>
                  <td className="py-2 px-4">$500</td>
                  <td className="py-2 px-4 text-green-600">Completed</td>
                </tr>
                <tr className="border-b hover:bg-gray-100">
                  <td className="py-2 px-4">2025-11-03</td>
                  <td className="py-2 px-4">Office Supplies</td>
                  <td className="py-2 px-4">Expense</td>
                  <td className="py-2 px-4">$200</td>
                  <td className="py-2 px-4 text-red-600">Pending</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-4">
            <button
              onClick={() => setShowModal(true)}
              className="bg-indigo-500 text-white px-6 py-3 rounded-lg shadow-md hover:bg-indigo-600"
            >
              Add User
            </button>
            <button className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-md hover:bg-green-600">
              Generate Report
            </button>
          </div>
        </main>
      </div>

      {/* Footer */}
      <Footer />

      {/* Add User Modal */}
      {showModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Add New User</h2>
            <form>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Username</label>
                <input
                  type="text"
                  name="username"
                  value={newUser.username}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={newUser.email}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Password</label>
                <input
                  type="password"
                  name="password"
                  value={newUser.password}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Role</label>
                <select
                  name="role"
                  value={newUser.role}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="accountant">Accountant</option>
                </select>
              </div>
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddUser}
                  className="bg-indigo-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-indigo-600"
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;