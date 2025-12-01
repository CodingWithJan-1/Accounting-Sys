import React, { useEffect, useState } from 'react';
import Header from '../components/shared/Header';
import Sidebar from '../components/shared/Sidebar';
import Footer from '../components/shared/Footer';
import axios from '../services/api';

const AdjustingEntries = () => {
  const [accounts, setAccounts] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state for new adjusting entry
  const [dateIssued, setDateIssued] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [entries, setEntries] = useState([
    { account_id: '', entry_type: 'DEBIT', amount: 0, description: '' },
    { account_id: '', entry_type: 'CREDIT', amount: 0, description: '' },
  ]);

  // Load data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [acctRes, vouchRes] = await Promise.all([
          axios.get('/api/accounts'),
          axios.get('/api/adjusting-entries'),
        ]);
        setAccounts(acctRes.data.filter(a => !a.account_name?.toLowerCase().startsWith('to be assign')));
        setVouchers(vouchRes.data || []);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data');
      }
    };
    fetchData();
  }, []);

  // Update entry line
  const updateEntry = (idx, field, value) => {
    const updated = [...entries];
    updated[idx][field] = value;
    setEntries(updated);
  };

  // Add blank line
  const addLine = () => {
    setEntries([...entries, { account_id: '', entry_type: 'DEBIT', amount: 0, description: '' }]);
  };

  // Remove line
  const removeLine = (idx) => {
    setEntries(entries.filter((_, i) => i !== idx));
  };

  // Calculate totals
  const totalDebit = entries
    .filter(e => e.entry_type === 'DEBIT')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const totalCredit = entries
    .filter(e => e.entry_type === 'CREDIT')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  // Save adjusting voucher
  const handleSave = async () => {
    if (!dateIssued) {
      setError('Date is required');
      return;
    }
    if (entries.length === 0) {
      setError('At least one entry is required');
      return;
    }
    if (!isBalanced) {
      setError('Entries must balance (Debit = Credit)');
      return;
    }
    if (entries.some(e => !e.account_id)) {
      setError('All entries must have an account');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/adjusting-entries', {
        date_issued: dateIssued,
        description: description || null,
        entries,
        prepared_by: 1, // replace with current user id from auth
      });
      alert(`Adjusting voucher ${res.data.av_number} created successfully`);
      // Reset form
      setDateIssued(new Date().toISOString().split('T')[0]);
      setDescription('');
      setEntries([
        { account_id: '', entry_type: 'DEBIT', amount: 0, description: '' },
        { account_id: '', entry_type: 'CREDIT', amount: 0, description: '' },
      ]);
      // Reload vouchers
      const vRes = await axios.get('/api/adjusting-entries');
      setVouchers(vRes.data || []);
    } catch (err) {
      console.error('Error saving:', err);
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  // Post voucher
  const handlePost = async (voucherId) => {
    if (!window.confirm('Post this adjusting voucher?')) return;
    try {
      await axios.post(`/api/adjusting-entries/${voucherId}/post`, { posted_by: 1 });
      alert('Voucher posted successfully');
      const vRes = await axios.get('/api/adjusting-entries');
      setVouchers(vRes.data || []);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post');
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 pb-12 bg-gray-100">
          <h1 className="text-2xl font-bold mb-6">Adjusting Entries</h1>

          {/* Form */}
          <div className="bg-white p-6 rounded shadow mb-6">
            <h2 className="text-xl font-semibold mb-4">Create New Adjusting Voucher</h2>

            {error && <div className="text-red-600 mb-3">{error}</div>}

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium">Date</label>
                <input
                  type="date"
                  value={dateIssued}
                  onChange={e => setDateIssued(e.target.value)}
                  className="w-full border rounded px-2 py-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="e.g., Depreciation adjustment"
                  className="w-full border rounded px-2 py-1"
                />
              </div>
            </div>

            {/* Entries table */}
            <table className="w-full border-collapse mb-4">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border px-2 py-1 text-left">Account</th>
                  <th className="border px-2 py-1 text-left">Type</th>
                  <th className="border px-2 py-1 text-right">Amount</th>
                  <th className="border px-2 py-1 text-left">Description</th>
                  <th className="border px-2 py-1 w-8">X</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, idx) => (
                  <tr key={idx}>
                    <td className="border px-2 py-1">
                      <select
                        value={e.account_id}
                        onChange={val => updateEntry(idx, 'account_id', val.target.value)}
                        className="w-full border rounded px-1"
                      >
                        <option value="">— Select —</option>
                        {accounts.map(a => (
                          <option key={a.id} value={a.id}>
                            {a.account_name} ({a.account_code})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border px-2 py-1">
                      <select
                        value={e.entry_type}
                        onChange={val => updateEntry(idx, 'entry_type', val.target.value)}
                        className="w-full border rounded px-1"
                      >
                        <option value="DEBIT">DEBIT</option>
                        <option value="CREDIT">CREDIT</option>
                      </select>
                    </td>
                    <td className="border px-2 py-1">
                      <input
                        type="number"
                        step="0.01"
                        value={e.amount}
                        onChange={val => updateEntry(idx, 'amount', val.target.value)}
                        className="w-full border rounded px-1 text-right"
                      />
                    </td>
                    <td className="border px-2 py-1">
                      <input
                        type="text"
                        value={e.description}
                        onChange={val => updateEntry(idx, 'description', val.target.value)}
                        placeholder="Optional"
                        className="w-full border rounded px-1"
                      />
                    </td>
                    <td className="border px-2 py-1 text-center">
                      <button onClick={() => removeLine(idx)} className="text-red-500 hover:text-red-700">✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals and balance check */}
            <div className="flex justify-between items-center mb-4">
              <button onClick={addLine} className="bg-gray-500 text-white px-3 py-1 rounded">+ Add Line</button>
              <div className="text-sm">
                Debit: ₱{totalDebit.toFixed(2)} | Credit: ₱{totalCredit.toFixed(2)}
                {isBalanced ? (
                  <span className="text-green-600 ml-2">✓ Balanced</span>
                ) : (
                  <span className="text-red-600 ml-2">✗ Not Balanced</span>
                )}
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={loading || !isBalanced}
              className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Adjusting Voucher'}
            </button>
          </div>

          {/* List of vouchers */}
          <div className="bg-white rounded shadow overflow-auto">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Adjusting Vouchers</h2>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">AV No.</th>
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Description</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vouchers.length === 0 ? (
                  <tr><td colSpan={6} className="px-3 py-4 text-center text-gray-600">No adjusting vouchers</td></tr>
                ) : (
                  vouchers.map(v => (
                    <tr key={v.id} className="border-t">
                      <td className="px-3 py-2">{v.av_number}</td>
                      <td className="px-3 py-2">{new Date(v.date_issued).toLocaleDateString()}</td>
                      <td className="px-3 py-2">{v.description || '—'}</td>
                      <td className="px-3 py-2 text-right">₱{Number(v.total_amount).toFixed(2)}</td>
                      <td className="px-3 py-2">
                        <span className={`px-2 py-1 rounded text-sm ${
                          v.status === 'POSTED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        {v.status === 'DRAFT' ? (
                          <button
                            onClick={() => handlePost(v.id)}
                            className="text-blue-500 hover:underline text-sm"
                          >
                            Post
                          </button>
                        ) : (
                          <span className="text-gray-400 text-sm">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default AdjustingEntries;