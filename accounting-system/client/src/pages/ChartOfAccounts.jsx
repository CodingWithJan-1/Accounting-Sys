import React, { useState, useEffect } from 'react';
import axios from '../services/api';
import Sidebar from '../components/shared/Sidebar';
import Header from '../components/shared/Header';
import Footer from '../components/shared/Footer';

const ChartOfAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    id: null,
    account_code: '',
    account_name: '',
    account_type: '',
    normal_balance: '',
    debit_effect: '',
    credit_effect: '',
    description: '',
    is_active: true,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Define the hierarchy for SUB-ELEMENTS/ELEMENTS
  const hierarchy = {
    ASSET: 1,
    'CONTRA - ASSET': 2,
    LIABILITY: 3,
    'CONTRA - LIABILITY': 4,
    EQUITY: 5,
    'CONTRA - EQUITY': 6,
    INCOME: 7,
    EXPENSE: 8,
  };

  // Fetch and sort accounts
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await axios.get('/api/chart-of-accounts');
        const sortedAccounts = response.data.sort((a, b) => {
          const hierarchyA = hierarchy[a.account_type] || 99;
          const hierarchyB = hierarchy[b.account_type] || 99;
          if (hierarchyA !== hierarchyB) {
            return hierarchyA - hierarchyB;
          }
          return a.account_code.localeCompare(b.account_code);
        });
        setAccounts(sortedAccounts);
        setFilteredAccounts(sortedAccounts);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching accounts:', err);
      }
    };
    fetchAccounts();
  }, []);

  // Filter accounts based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredAccounts(accounts);
    } else {
      const lowerSearchTerm = searchTerm.toLowerCase();
      const filtered = accounts.filter(
        account =>
          account.account_code.toLowerCase().includes(lowerSearchTerm) ||
          account.account_name.toLowerCase().includes(lowerSearchTerm) ||
          account.account_type.toLowerCase().includes(lowerSearchTerm)
      );
      setFilteredAccounts(filtered);
    }
  }, [searchTerm, accounts]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });

    // Auto-fill normal balance based on account type
    if (name === 'account_type') {
      setFormData({
        ...formData,
        account_type: value,
        normal_balance: value === 'ASSET' || value === 'EXPENSE' ? 'DEBIT' : 'CREDIT',
        debit_effect: value === 'ASSET' || value === 'EXPENSE' ? 'INCREASE' : 'DECREASE',
        credit_effect: value === 'ASSET' || value === 'EXPENSE' ? 'DECREASE' : 'INCREASE',
      });
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.account_code || !formData.account_name || !formData.account_type || !formData.normal_balance) {
      alert('Please fill in all required fields.');
      return;
    }

    try {
      if (isEditing) {
        await axios.put(`/api/chart-of-accounts/${formData.id}`, formData);
        alert('Account updated successfully!');
      } else {
        await axios.post('/api/chart-of-accounts', formData);
        alert('Account added successfully!');
      }

      // Refresh accounts list
      const response = await axios.get('/api/chart-of-accounts');
      const sortedAccounts = response.data.sort((a, b) => {
        const hierarchyA = hierarchy[a.account_type] || 99;
        const hierarchyB = hierarchy[b.account_type] || 99;
        if (hierarchyA !== hierarchyB) {
          return hierarchyA - hierarchyB;
        }
        return a.account_code.localeCompare(b.account_code);
      });
      setAccounts(sortedAccounts);
      setFilteredAccounts(sortedAccounts);
      setSearchTerm('');
      setFormData({
        id: null,
        account_code: '',
        account_name: '',
        account_type: '',
        normal_balance: '',
        debit_effect: '',
        credit_effect: '',
        description: '',
        is_active: true,
      });
      setIsEditing(false);
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving account:', err);
      alert('An error occurred while saving the account.');
    }
  };

  // Open modal for editing
  const handleEdit = (account) => {
    setFormData(account);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // Open modal for adding
  const handleAdd = () => {
    setFormData({
      id: null,
      account_code: '',
      account_name: '',
      account_type: '',
      normal_balance: '',
      debit_effect: '',
      credit_effect: '',
      description: '',
      is_active: true,
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  // Deactivate account
  const handleDeactivate = async (account) => {
    if (!window.confirm(`Deactivate account "${account.account_name}"? This will hide it from lists.`)) return;
    try {
      const res = await axios.delete(`/api/chart-of-accounts/${account.id}`);
      // refresh accounts list
      const list = await axios.get('/api/chart-of-accounts');
      const sortedAccounts = list.data.sort((a, b) => {
        const hierarchyA = hierarchy[a.account_type] || 99;
        const hierarchyB = hierarchy[b.account_type] || 99;
        if (hierarchyA !== hierarchyB) {
          return hierarchyA - hierarchyB;
        }
        return a.account_code.localeCompare(b.account_code);
      });
      setAccounts(sortedAccounts);
      setFilteredAccounts(sortedAccounts);
      alert(res.data?.message || 'Account deactivated.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to deactivate account.';
      alert(msg);
      console.error('Error deactivating account:', err);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex flex-1 ">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 p-6 bg-gray-100 overflow-y-auto">
           <h1 className="text-3xl font-bold text-gray-800 mb-6">📋 Chart of Accounts</h1>

           {/* Add Account Button & Search Box */}
           <div className="flex gap-3 mb-4">
             <button
               onClick={handleAdd}
               className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
             >
               + Add New Account
             </button>
             <input
               type="text"
               placeholder="🔍 Search by code, name, or type..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="flex-1 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
             />
           </div>

           {/* Accounts Table */}
           {loading ? (
             <div className="flex justify-center items-center h-64">
               <p className="text-lg text-gray-600">Loading accounts...</p>
             </div>
           ) : filteredAccounts.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 bg-white shadow-md rounded-lg">
               <p className="text-xl text-gray-600 font-semibold">⚠️ No accounts found</p>
               <p className="text-gray-500 mt-2">
                 {searchTerm ? 'Try adjusting your search criteria.' : 'Please add accounts to the Chart of Accounts to get started.'}
               </p>
             </div>
           ) : (
             <div className="bg-white shadow-md rounded-lg overflow-x-auto">
               <table className="w-full text-left border-collapse whitespace-nowrap">
                 <thead className="bg-gray-200 text-gray-700 sticky top-0">
                   <tr>
                     <th className="px-6 py-3 border-b">Account Code</th>
                     <th className="px-6 py-3 border-b">Account Name</th>
                     <th className="px-6 py-3 border-b">Account Type</th>
                     <th className="px-6 py-3 border-b">Normal Balance</th>
                     <th className="px-6 py-3 border-b">Debit Effect</th>
                     <th className="px-6 py-3 border-b">Credit Effect</th>
                     <th className="px-6 py-3 border-b text-center">Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {filteredAccounts.map((account, index) => (
                     <tr
                       key={account.id}
                       className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                     >
                       <td className="px-6 py-4 border-b">{account.account_code}</td>
                       <td className="px-6 py-4 border-b">{account.account_name}</td>
                       <td className="px-6 py-4 border-b">{account.account_type}</td>
                       <td className="px-6 py-4 border-b">{account.normal_balance}</td>
                       <td className="px-6 py-4 border-b">{account.debit_effect}</td>
                       <td className="px-6 py-4 border-b">{account.credit_effect}</td>
                       <td className="px-6 py-4 border-b text-center">
                         <button
                           className="text-blue-500 hover:underline"
                           onClick={() => handleEdit(account)}
                         >
                           Edit
                         </button>
                         <button
                           className="text-red-500 hover:underline ml-4"
                           onClick={() => handleDeactivate(account)}
                         >
                           Deactivate
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           )}

           {/* Back to Top Button */}
           {filteredAccounts.length > 0 && (
             <div className="flex justify-center mt-6">
               <button
                 onClick={scrollToTop}
                 className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
               >
                 ↑ Back to Top
               </button>
             </div>
           )}
         </main>
       </div>

       {/* Footer */}
       <Footer />

       {/* Modal */}
       {isModalOpen && (
         <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex justify-center items-center z-50">
           <div className="bg-white p-6 rounded-lg shadow-lg w-1/2 max-h-screen overflow-y-auto">
             <h2 className="text-xl font-semibold mb-4">{isEditing ? 'Edit Account' : 'Add New Account'}</h2>
             <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700">Account Code *</label>
                  <input
                    type="text"
                    name="account_code"
                    value={formData.account_code}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700">Account Name *</label>
                  <input
                    type="text"
                    name="account_name"
                    value={formData.account_name}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700">Account Type *</label>
                  <select
                    name="account_type"
                    value={formData.account_type}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    required
                  >
                    <option value="">Select Type</option>
                    <option value="ASSET">ASSET</option>
                    <option value="CONTRA - ASSET">CONTRA - ASSET</option>
                    <option value="LIABILITY">LIABILITY</option>
                    <option value="CONTRA - LIABILITY">CONTRA - LIABILITY</option>
                    <option value="EQUITY">EQUITY</option>
                    <option value="CONTRA - EQUITY">CONTRA - EQUITY</option>
                    <option value="INCOME">INCOME</option>
                    <option value="EXPENSE">EXPENSE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700">Normal Balance *</label>
                  <input
                    type="text"
                    name="normal_balance"
                    value={formData.normal_balance}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    readOnly
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700">Debit Effect *</label>
                  <input
                    type="text"
                    name="debit_effect"
                    value={formData.debit_effect}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    readOnly
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700">Credit Effect *</label>
                  <input
                    type="text"
                    name="credit_effect"
                    value={formData.credit_effect}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    readOnly
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-700">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-gray-700">Active</label>
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleInputChange}
                    className="h-5 w-5"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded mr-2 hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  {isEditing ? 'Update Account' : 'Add Account'}
                </button>
              </div>
            </form>
           </div>
         </div>
       )}
     </div>
   );
 };

 export default ChartOfAccounts;