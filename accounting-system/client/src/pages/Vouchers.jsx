import React, { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import Header from '../components/shared/Header';
import Footer from '../components/shared/Footer';
import axios from '../services/api';
import useAuth from '../hooks/useAuth'; // Import authentication hook

const Vouchers = () => {
  const { user } = useAuth();
  const [vouchers, setVouchers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVoucherId, setEditingVoucherId] = useState(null); // null => create mode, id => edit mode
  const [formData, setFormData] = useState({
    voucher_type: 'Cash Receipt',
    date_issued: '',
    payee: '',
    description: '',
  });
  const [accounts, setAccounts] = useState([]); // State to hold accounts for dropdown
  const [lines, setLines] = useState([
    { account_id: '', type: 'DEBIT', amount: '', description: '', payee: '' },
    { account_id: '', type: 'CREDIT', amount: '', description: '', payee: '' },
  ]);
  const [loadingList, setLoadingList] = useState(false);

  // Fetch vouchers helper + initial load
  const fetchVouchers = async () => {
    try {
      setLoadingList(true);
      const response = await axios.get('/api/vouchers');
      setVouchers(response.data || []);
    } catch (err) {
      console.error('Error fetching vouchers:', err);
    } finally {
      setLoadingList(false);
    }
  };

  // Fetch accounts for dropdown
  const fetchAccounts = async () => {
    try {
      const response = await axios.get('/api/accounts');
      setAccounts(response.data || []);
    } catch (err) {
      console.error('Error fetching accounts:', err);
    }
  };

  useEffect(() => {
    fetchVouchers();
    fetchAccounts();
  }, []);

  // Open the modal for creating a new voucher
  const openModal = () => {
    setEditingVoucherId(null);
    setFormData({
      voucher_type: 'Cash Receipt',
      date_issued: '',
      payee: '',
      description: '',
    });
    setLines([
      { account_id: '', type: 'DEBIT', amount: '', description: '', payee: '' },
      { account_id: '', type: 'CREDIT', amount: '', description: '', payee: '' },
    ]);
    setIsModalOpen(true);
  };

  // Open modal for editing existing voucher (prefill lines if available)
  const openEditModal = (voucher) => {
    setEditingVoucherId(voucher.id);
    setFormData({
      voucher_type: voucher.voucher_type || 'Cash Receipt',
      date_issued: voucher.date_issued ? voucher.date_issued.split('T')[0] : '',
      payee: voucher.payee || '',
      description: voucher.description || '',
    });
    // Prefill lines if voucher.lines exists, otherwise keep two-line default
    if (Array.isArray(voucher.lines) && voucher.lines.length > 0) {
      setLines(voucher.lines.map(l => ({
        account_id: l.account_id || '',
        type: (l.debit && Number(l.debit) > 0) ? 'DEBIT' : 'CREDIT',
        amount: (l.debit && Number(l.debit) > 0) ? Number(l.debit) : Number(l.credit || 0),
        description: l.description || '',
        payee: l.payee || '',
      })));
    } else {
      setLines([
        { account_id: '', type: 'DEBIT', amount: '', description: '', payee: '' },
        { account_id: '', type: 'CREDIT', amount: '', description: '', payee: '' },
      ]);
    }
    setIsModalOpen(true);
  };

  // Close the modal
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingVoucherId(null);
    setFormData({
      voucher_type: 'Cash Receipt',
      date_issued: '',
      payee: '',
      description: '',
    });
    setLines([
      { account_id: '', type: 'DEBIT', amount: '', description: '', payee: '' },
      { account_id: '', type: 'CREDIT', amount: '', description: '', payee: '' },
    ]);
  };

  // Header input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Line handlers
  const updateLine = (idx, patch) => {
    setLines(prev => prev.map((l, i) => i === idx ? { ...l, ...patch } : l));
  };
  const addLine = (defaults = { account_id: '', type: 'CREDIT', amount: '', description: '', payee: '' }) => {
    setLines(prev => [...prev, defaults]);
  };
  const removeLine = (idx) => {
    if (lines.length <= 2) return; // keep at least two lines
    setLines(prev => prev.filter((_, i) => i !== idx));
  };

  const totalByType = (type) => {
    return lines
      .filter(l => l.type === type)
      .reduce((s, l) => s + (Number(l.amount || 0)), 0);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const totalDebit = totalByType('DEBIT');
    const totalCredit = totalByType('CREDIT');

    if (totalDebit === 0 && totalCredit === 0) {
      return alert('Please enter at least one line with amount.');
    }

    if (totalDebit !== totalCredit) {
      return alert(`Voucher not balanced. Debits: ${totalDebit}, Credits: ${totalCredit}`);
    }

    // Validate required header fields for purchase-like vouchers
    if (!formData.date_issued) {
      return alert('Please select Date Issued.');
    }

    // Prepare payload lines: send account_id, debit, credit, description, payee
    const payloadLines = lines.map(l => ({
      account_id: l.account_id || null,
      debit: l.type === 'DEBIT' ? Number(l.amount || 0) : 0,
      credit: l.type === 'CREDIT' ? Number(l.amount || 0) : 0,
      description: l.description || '',
      payee: l.payee || '',
    }));

    try {
      if (editingVoucherId) {
        await axios.put(`/api/vouchers/${editingVoucherId}`, {
          ...formData,
          total_amount: totalDebit || totalCredit,
          lines: payloadLines,
          prepared_by: user.id,
        });
        alert('Voucher updated successfully.');
      } else {
        await axios.post('/api/vouchers', {
          ...formData,
          total_amount: totalDebit || totalCredit,
          lines: payloadLines,
          prepared_by: user.id,
        });
        alert('Voucher created successfully.');
      }

      await fetchVouchers();
      closeModal();
    } catch (err) {
      console.error('Error saving voucher:', err);
      alert(err.response?.data?.message || 'Failed to save voucher. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this voucher? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/vouchers/${id}`);
        alert('Voucher deleted successfully!');
        setVouchers((prevVouchers) => prevVouchers.filter((voucher) => voucher.id !== id));
      } catch (err) {
        console.error('Error deleting voucher:', err);
        alert('Failed to delete voucher. Please try again.');
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 p-6 bg-gray-100">
          <div className="flex-1 p-6 pb-12 bg-gray-100">
            <div className="flex justify-between items-center mb-6 mt-6">
              <h1 className="text-3xl font-bold text-gray-800">💸 Vouchers</h1>
              <button
                onClick={openModal}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                + New Voucher
              </button>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
              <table className="table-auto w-full text-left border-collapse">
                <thead className="bg-gray-200 text-gray-700">
                  <tr>
                    <th className="px-6 py-3 border-b text-sm font-medium">Voucher No.</th>
                    <th className="px-6 py-3 border-b text-sm font-medium">Type</th>
                    <th className="px-6 py-3 border-b text-sm font-medium">Date Issued</th>
                    <th className="px-6 py-3 border-b text-sm font-medium">Payee</th>
                    <th className="px-6 py-3 border-b text-sm font-medium">Description</th>
                    <th className="px-6 py-3 border-b text-sm font-medium text-right">Total Amount</th>
                    <th className="px-6 py-3 border-b text-sm font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(!vouchers || vouchers.length === 0) ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-4 text-center text-gray-600">
                        No vouchers found.
                      </td>
                    </tr>
                  ) : (
                    vouchers.map((v) => {
                      return (
                        <tr key={v.id}>
                          <td className="px-6 py-4 border-b text-sm">{v.voucher_number}</td>
                          <td className="px-6 py-4 border-b text-sm">{v.voucher_type}</td>
                          <td className="px-6 py-4 border-b text-sm">
                            {v.date_issued ? new Date(v.date_issued).toLocaleDateString() : ''}
                          </td>
                          <td className="px-6 py-4 border-b text-sm">{v.payee}</td>
                          <td className="px-6 py-4 border-b text-sm">{v.description}</td>
                          <td className="px-6 py-4 border-b text-sm text-right">
                            {`₱${(Number(v.total_amount) || 0).toFixed(2)}`}
                          </td>
                          <td className="px-6 py-4 border-b text-sm text-center">
                            <button onClick={() => openEditModal(v)} className="text-green-500 hover:underline ml-4">
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(v.id)}
                              className="text-red-500 hover:underline ml-4"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </div>

      {/* New/Edit Voucher Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex backdrop-blur-sm items-start justify-center z-50 pt-16">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">
              {editingVoucherId ? 'Edit Voucher' : 'New Voucher'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Voucher Type</label>
                  <select
                    name="voucher_type"
                    value={formData.voucher_type}
                    onChange={handleInputChange}
                    className="block w-full border rounded-md px-3 py-2 text-gray-700"
                  >
                    <option value="Cash Receipt">Cash Receipt</option>
                    <option value="Cash Disbursement">Cash Disbursement</option>
                    <option value="Journal Voucher">Journal Voucher</option>
                    <option value="Purchase">Purchase</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date Issued</label>
                  <input
                    type="date"
                    name="date_issued"
                    value={formData.date_issued}
                    onChange={handleInputChange}
                    className="block w-full border rounded-md px-3 py-2 text-gray-700"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payee</label>
                  <input
                    name="payee"
                    value={formData.payee}
                    onChange={handleInputChange}
                    className="block w-full border rounded-md px-3 py-2 text-gray-700"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <input
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="block w-full border rounded-md px-3 py-2 text-gray-700"
                  />
                </div>
              </div>

              {/* Lines */}
              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Lines</h3>
                  <div className="text-sm text-gray-600">
                    Debit: ₱{totalByType('DEBIT').toFixed(2)} — Credit: ₱{totalByType('CREDIT').toFixed(2)}
                  </div>
                </div>

                <div className="space-y-2">
                  {lines.map((line, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-4">
                        <select
                          value={line.account_id}
                          onChange={(e) => updateLine(idx, { account_id: e.target.value })}
                          className="w-full border rounded px-2 py-2"
                        >
                          <option value="">Select account</option>
                          {accounts.map(a => (
                            <option key={a.id} value={a.id}>
                              {a.account_code ? `${a.account_code} — ${a.account_name}` : a.account_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <select
                          value={line.type}
                          onChange={(e) => updateLine(idx, { type: e.target.value })}
                          className="w-full border rounded px-2 py-2"
                        >
                          <option value="DEBIT">DEBIT</option>
                          <option value="CREDIT">CREDIT</option>
                        </select>
                      </div>

                      <div className="col-span-3">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={line.amount}
                          onChange={(e) => updateLine(idx, { amount: e.target.value })}
                          className="w-full border rounded px-2 py-2"
                          placeholder="Amount"
                        />
                      </div>

                      <div className="col-span-2">
                        <input
                          value={line.payee}
                          onChange={(e) => updateLine(idx, { payee: e.target.value })}
                          className="w-full border rounded px-2 py-2"
                          placeholder="Line payee (optional)"
                        />
                      </div>

                      <div className="col-span-1 flex gap-1 justify-end">
                        <button type="button" onClick={() => removeLine(idx)} className="text-red-500 px-2">Remove</button>
                      </div>

                      <div className="col-span-12">
                        <input
                          value={line.description}
                          onChange={(e) => updateLine(idx, { description: e.target.value })}
                          className="w-full border rounded px-2 py-2 mt-1"
                          placeholder="Line description (optional)"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 mt-3">
                  <button type="button" onClick={() => addLine()} className="bg-gray-100 border px-3 py-2 rounded">+ Add line</button>
                  <button
                    type="button"
                    onClick={() => {
                      // quick helper to add a second credit line (common case)
                      addLine({ account_id: '', type: 'CREDIT', amount: '', description: '', payee: '' });
                    }}
                    className="bg-gray-100 border px-3 py-2 rounded"
                  >
                    + Add credit line
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end mt-6 gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded-md"
                >
                  {editingVoucherId ? 'Update Voucher' : 'Create Voucher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Vouchers;