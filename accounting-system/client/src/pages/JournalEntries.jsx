import React, { useState, useEffect } from 'react';
import axios from '../services/api';
import Header from '../components/shared/Header';
import Footer from '../components/shared/Footer';
import Sidebar from '../components/shared/Sidebar';

const JournalEntries = () => {
  const [entries, setEntries] = useState([]);
  const [totalDebit, setTotalDebit] = useState(0);
  const [totalCredit, setTotalCredit] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [formData, setFormData] = useState({
    voucher_id: '',
    account_id: '',
    entry_type: 'DEBIT',
    amount: '',
    description: '',
    prepared_by: '',
  });
  const [accounts, setAccounts] = useState([]); // State for account names

  // Fetch journal entries helper (re-usable)
  const fetchEntries = async () => {
    try {
      const response = await axios.get('/api/journal-entries');
      const data = response.data || [];
      setEntries(data);
      // calculate totals (ensure numeric)
      const debitSum = data.reduce((sum, entry) => sum + (Number(entry.debit) || 0), 0);
      const creditSum = data.reduce((sum, entry) => sum + (Number(entry.credit) || 0), 0);
      setTotalDebit(debitSum);
      setTotalCredit(creditSum);
    } catch (err) {
      console.error('Error fetching journal entries:', err);
    }
  };

  // Fetch journal entries
  useEffect(() => {
    fetchEntries();
  }, []);

  // Fetch account names for dropdown
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await axios.get('/api/chart-of-accounts');
        setAccounts(response.data); // Populate dropdown with account names
      } catch (err) {
        console.error('Error fetching accounts:', err);
      }
    };
    fetchAccounts();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle voucher change
  const handleVoucherChange = async (e) => {
    const voucherId = e.target.value;
    setFormData((prevData) => ({ ...prevData, voucher_id: voucherId }));

    try {
      const response = await axios.get(`/api/vouchers/${voucherId}`);
      const voucher = response.data;

      // Auto-fill fields based on voucher details
      setFormData((prevData) => ({
        ...prevData,
        jev_number: voucher.jev_number,
        voucher_number: voucher.voucher_number,
        date: voucher.date_issued,
        payee: voucher.payee,
        description: voucher.description,
      }));
    } catch (err) {
      console.error('Error fetching voucher details:', err);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/journal-entries', formData);
      alert('Journal entry created successfully!');
      setIsModalOpen(false);
      await fetchEntries();
    } catch (err) {
      console.error('Error creating journal entry:', err);
      alert('Failed to create journal entry. Please try again.');
    }
  };

  // --- Edit modal helpers ---
  const openEditModal = (entry) => {
    setEditingEntry({
      id: entry.id,
      account_id: entry.account_id || '',
      entry_type: entry.entry_type || 'DEBIT',
      amount: entry.debit ? Number(entry.debit) : entry.credit ? Number(entry.credit) : 0,
      description: entry.journal_description || entry.description || '',
    });
    setIsEditOpen(true);
  };

  const closeEditModal = () => {
    setEditingEntry(null);
    setIsEditOpen(false);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingEntry((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingEntry) return;
    try {
      const payload = {
        account_id: editingEntry.account_id,
        entry_type: editingEntry.entry_type,
        amount: Number(editingEntry.amount) || 0,
        description: editingEntry.description,
      };
      await axios.put(`/api/journal-entries/${editingEntry.id}`, payload);
      await fetchEntries(); // refresh and recalc totals
      closeEditModal();
      alert('Journal entry updated.');
    } catch (err) {
      console.error('Error updating journal entry:', err);
      alert('Failed to update. Please try again.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar />

        {/* Journal Entries Content */}
        <div className="flex-1 p-6 bg-gray-100">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">📘 Journal Entries</h1>

          {/* Add Journal Entry Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="mb-4 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            + New Journal Entry
          </button>

          {/* Journal Entries Table */}
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <table className="table-auto w-full text-left border-collapse">
              <thead className="bg-gray-200 text-gray-700">
                <tr>
                  <th className="px-6 py-3 border-b text-sm font-medium">JEV No.</th>
                  <th className="px-6 py-3 border-b text-sm font-medium">Date</th>
                  <th className="px-6 py-3 border-b text-sm font-medium">Voucher No.</th>
                  <th className="px-6 py-3 border-b text-sm font-medium">Account Name</th>
                  <th className="px-6 py-3 border-b text-sm font-medium">Entry Type</th>
                  <th className="px-6 py-3 border-b text-sm font-medium text-right">Debit</th>
                  <th className="px-6 py-3 border-b text-sm font-medium text-right">Credit</th>
                  <th className="px-6 py-3 border-b text-sm font-medium">Prepared By</th>
                  <th className="px-6 py-3 border-b text-sm font-medium">Description</th>
                  <th className="px-6 py-3 border-b text-sm font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className={entry.entry_type === 'DEBIT' ? 'bg-green-50' : 'bg-red-50'}>
                    <td className="px-6 py-4 border-b">{entry.jev_number}</td>
                    <td className="px-6 py-4 border-b">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 border-b">{entry.voucher_number}</td>
                    <td className="px-6 py-4 border-b">{entry.account_name}</td>
                    <td className="px-6 py-4 border-b">
                      <span
                        className={`px-2 py-1 rounded ${
                          entry.entry_type === 'DEBIT' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {entry.entry_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 border-b text-right">₱{Number(entry.debit || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 border-b text-right">₱{Number(entry.credit || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 border-b">{entry.prepared_by}</td>
                    <td className="px-6 py-4 border-b">{entry.journal_description}</td>
                    <td className="px-6 py-4 border-b text-center">
                      <button className="text-blue-500 hover:underline">View</button>
                      <button onClick={() => openEditModal(entry)} className="text-green-500 hover:underline ml-4">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-4 flex justify-end">
            <p className="text-lg pr-5 font-bold">Total Debit: ₱{Number(totalDebit || 0).toFixed(2)}</p>
            <p className="text-lg font-bold">Total Credit: ₱{Number(totalCredit || 0).toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />

      {/* Modal for New Journal Entry */}
      {isModalOpen && (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/2">
            <h2 className="text-2xl font-bold mb-4">New Journal Entry</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Voucher ID</label>
                <input
                  type="text"
                  name="voucher_id"
                  value={formData.voucher_id}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter Voucher ID"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Account Name</label>
                <select
                  name="account_id"
                  value={formData.account_id}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                >
                  <option value="">Select Account</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.account_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Amount</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter Amount"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Entry Type</label>
                <select
                  name="entry_type"
                  value={formData.entry_type}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                >
                  <option value="DEBIT">DEBIT</option>
                  <option value="CREDIT">CREDIT</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter Description"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 mr-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal for Journal Entry */}
      {isEditOpen && editingEntry && (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/2">
            <h2 className="text-2xl font-bold mb-4">Edit Journal Entry</h2>
            <form onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Account Name</label>
                <select
                  name="account_id"
                  value={editingEntry.account_id}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                >
                  <option value="">Select Account</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.account_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Amount</label>
                <input
                  type="number"
                  name="amount"
                  value={editingEntry.amount}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter Amount"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Entry Type</label>
                <select
                  name="entry_type"
                  value={editingEntry.entry_type}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                >
                  <option value="DEBIT">DEBIT</option>
                  <option value="CREDIT">CREDIT</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">Description</label>
                <textarea
                  name="description"
                  value={editingEntry.description}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter Description"
                />
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={closeEditModal} className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 mr-2">Cancel</button>
                <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Save changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JournalEntries;

