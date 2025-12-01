import React, { useEffect, useState } from 'react';
import Header from '../components/shared/Header';
import Sidebar from '../components/shared/Sidebar';
import Footer from '../components/shared/Footer';
import axios from '../services/api';

const GeneralLedger = () => {
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState('');
  const [accountCode, setAccountCode] = useState(''); // added
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState([]);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [totals, setTotals] = useState({ totalDebit: 0, totalCredit: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res = await axios.get('/api/accounts');
        setAccounts(res.data || []);
      } catch (err) {
        console.error('Error fetching accounts:', err);
        setAccounts([]);
      }
    };
    fetchAccounts();
  }, []);

  const onAccountChange = (val) => {
    setAccountId(val);
    const found = accounts.find(a => a.id === val);
    setAccountCode(found?.account_code || ''); // set code immediately when selecting
  };

  const fetchLedger = async () => {
    if (!accountId || !from) {
      setError('Select an account and a From date.');
      return;
    }
    // if To not provided, default it to From so single-day queries still work
    const effectiveTo = to || from;
    // validate chronological order
    if (new Date(effectiveTo) < new Date(from)) {
      setError('To date must be the same or after From date.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await axios.get('/api/general-ledger', {
        params: { account_id: accountId, from, to: effectiveTo, page: 1, pageSize: 1000 },
      });
      setOpeningBalance(res.data.openingBalance || 0);
      setRows(res.data.rows || []);
      setTotals(res.data.totals || { totalDebit: 0, totalCredit: 0 });
      setAccountCode(res.data.account?.code || accountCode); // prefer API returned code
    } catch (err) {
      console.error('Error fetching ledger:', err);
      setError('Failed to load ledger.');
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    // placeholder: implement CSV export later
    alert('Export CSV not implemented yet.');
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 pb-12 bg-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">General Ledger</h1>
            <div>
              <button onClick={exportCsv} disabled={rows.length===0} className="bg-blue-500 text-white px-3 py-1 rounded mr-2">Export CSV</button>
            </div>
          </div>

          <div className="bg-white p-4 rounded shadow mb-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-sm block mb-1">Account</label>
                <select value={accountId} onChange={e => onAccountChange(e.target.value)} className="w-full border rounded px-2 py-1">
                  <option value="">Select account</option>
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.account_name}{a.account_code ? ` — ${a.account_code}` : ''}
                    </option>
                  ))}
                </select>
                <div className="text-sm text-gray-600 mt-1">Account Code: {accountCode || '—'}</div>
              </div>
              <div>
                <label className="text-sm block mb-1">From</label>
                <input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="w-full border rounded px-2 py-1" />
              </div>
              <div>
                <label className="text-sm block mb-1">To</label>
                <input type="date" value={to} onChange={e=>setTo(e.target.value)} className="w-full border rounded px-2 py-1" />
              </div>
              <div className="flex items-end">
                <button onClick={fetchLedger} className="bg-green-600 text-white px-4 py-2 rounded">Load</button>
              </div>
            </div>
            {error && <div className="text-red-600 mt-2">{error}</div>}
          </div>

          <div className="bg-white rounded shadow overflow-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">JEV No.</th>
                  <th className="px-3 py-2">Payee</th>
                  <th className="px-3 py-2">Particulars</th>
                  <th className="px-3 py-2 text-right">Debit</th>
                  <th className="px-3 py-2 text-right">Credit</th>
                  <th className="px-3 py-2 text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td colSpan={4} className="px-3 py-2 font-medium">Opening Balance</td>
                  <td className="px-3 py-2 text-right">-</td>
                  <td className="px-3 py-2 text-right">-</td>
                  <td className="px-3 py-2 text-right">{Number(openingBalance).toFixed(2)}</td>
                </tr>
                {loading ? (
                  <tr><td colSpan={7} className="px-3 py-4 text-center">Loading...</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={7} className="px-3 py-4 text-center text-gray-600">No transactions</td></tr>
                ) : (
                  rows.map(r => (
                    <tr key={r.journal_id} className="border-t">
                      <td className="px-3 py-2">{r.date ? new Date(r.date).toLocaleDateString() : ''}</td>
                      <td className="px-3 py-2">{r.jev_no}</td>
                      <td className="px-3 py-2">{r.payee}</td>
                      <td className="px-3 py-2">{r.particulars}</td>
                      <td className="px-3 py-2 text-right">₱{Number(r.debit || 0).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right">₱{Number(r.credit || 0).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right">₱{Number(r.running_balance || 0).toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={4} className="px-3 py-2 font-semibold">Totals</td>
                  <td className="px-3 py-2 text-right font-semibold">₱{Number(totals.totalDebit || 0).toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-semibold">₱{Number(totals.totalCredit || 0).toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-semibold">-</td>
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

export default GeneralLedger;