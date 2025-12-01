import React, { useEffect, useState } from 'react';
import { fetchTrialBalance } from '../../services/api';

const TrialBalance = () => {
    const [trialBalanceData, setTrialBalanceData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const getTrialBalance = async () => {
            try {
                const data = await fetchTrialBalance();
                setTrialBalanceData(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        getTrialBalance();
    }, []);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div>
            <h2>Trial Balance</h2>
            <table className="min-w-full border-collapse border border-gray-200">
                <thead>
                    <tr>
                        <th className="border border-gray-300 p-2">Account</th>
                        <th className="border border-gray-300 p-2">Debit</th>
                        <th className="border border-gray-300 p-2">Credit</th>
                    </tr>
                </thead>
                <tbody>
                    {trialBalanceData.map((account) => (
                        <tr key={account.id}>
                            <td className="border border-gray-300 p-2">{account.name}</td>
                            <td className="border border-gray-300 p-2">{account.debit}</td>
                            <td className="border border-gray-300 p-2">{account.credit}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TrialBalance;