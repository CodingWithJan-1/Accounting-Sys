import React, { useEffect, useState } from 'react';
import Header from '../components/shared/Header';
import Sidebar from '../components/shared/Sidebar';
import Footer from '../components/shared/Footer';
import axios from '../services/api';

const TrialBalance = () => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState({ total_debit: 0, total_credit: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTB = async () => {
    setError('');
    if (from && to && new Date(to) < new Date(from)) {
      setError('To date must be the same or after From date.');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get('/api/trial-balance', {
        params: { from: from || undefined, to: to || undefined, page: 1, pageSize: 1000 },
      });
      // filter out placeholder account names that start with "To be assign" (case-insensitive)
      const rows = (res.data.rows || []).filter(r => {
        const name = (r.account_name || '').toLowerCase();
        return !name.startsWith('to be assign');
      });
      setRows(rows);
      setTotals(res.data.totals || { total_debit: 0, total_credit: 0 });
    } catch (err) {
      console.error('Error fetching trial balance:', err);
      setError('Failed to load trial balance.');
      setRows([]);
      setTotals({ total_debit: 0, total_credit: 0 });
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    if (!rows.length) return;
    const header = ['PARTICULAR', 'UACS CODE', 'DEBIT', 'CREDIT'];
    const csv = [
      header.join(','),
      ...rows.map(r => [
        `"${r.account_name.replace(/"/g, '""')}"`,
        `"${r.account_code || ''}"`,
        r.debit ? r.debit.toFixed(2) : '',
        r.credit ? r.credit.toFixed(2) : '',
      ].join(',')),
      `Totals,,${totals.total_debit.toFixed(2)},${totals.total_credit.toFixed(2)}`,
    ].join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trial-balance_${from || 'all'}_${to || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    // Optionally load all-time on mount
    // fetchTB();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 pb-12 bg-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Trial Balance</h1>
            <div>
              <button onClick={exportCsv} disabled={rows.length===0} className="bg-blue-500 text-white px-3 py-1 rounded mr-2">Export CSV</button>
              <button onClick={() => window.print()} className="bg-gray-300 text-gray-800 px-3 py-1 rounded">Print</button>
            </div>
          </div>

          <div className="bg-white p-4 rounded shadow mb-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-sm block mb-1">From</label>
                <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="w-full border rounded px-2 py-1" />
              </div>
              <div>
                <label className="text-sm block mb-1">To</label>
                <input type="date" value={to} onChange={e => setTo(e.target.value)} className="w-full border rounded px-2 py-1" />
              </div>
              <div className="flex items-end">
                <button onClick={fetchTB} className="bg-green-600 text-white px-4 py-2 rounded">Load</button>
              </div>
              <div className="flex items-end justify-end">
                {loading && <div className="text-sm text-gray-600">Loading...</div>}
              </div>
            </div>
            {error && <div className="text-red-600 mt-2">{error}</div>}
          </div>

          <div className="bg-white rounded shadow overflow-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2">PARTICULAR</th>
                  <th className="px-3 py-2">UACS CODE</th>
                  <th className="px-3 py-2 text-right">DEBIT</th>
                  <th className="px-3 py-2 text-right">CREDIT</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={4} className="px-3 py-4 text-center text-gray-600">No accounts with balances in the selected range.</td></tr>
                ) : (
                  rows.map(r => (
                    <tr key={r.account_id} className="border-t">
                      <td className="px-3 py-2">{r.account_name}</td>
                      <td className="px-3 py-2">{r.account_code || '—'}</td>
                      <td className="px-3 py-2 text-right">{r.debit ? `₱${Number(r.debit).toFixed(2)}` : ''}</td>
                      <td className="px-3 py-2 text-right">{r.credit ? `₱${Number(r.credit).toFixed(2)}` : ''}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td className="px-3 py-2 font-semibold">Totals</td>
                  <td className="px-3 py-2"></td>
                  <td className="px-3 py-2 text-right font-semibold">₱{Number(totals.total_debit || 0).toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-semibold">₱{Number(totals.total_credit || 0).toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default TrialBalance;