import React, { useEffect, useState } from 'react';
import { fetchBalanceSheet } from '../../services/api';

const BalanceSheet = () => {
    const [balanceSheetData, setBalanceSheetData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const getBalanceSheetData = async () => {
            try {
                const data = await fetchBalanceSheet();
                setBalanceSheetData(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        getBalanceSheetData();
    }, []);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div>
            <h1>Balance Sheet</h1>
            <table>
                <thead>
                    <tr>
                        <th>Account</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {balanceSheetData.map((item) => (
                        <tr key={item.account}>
                            <td>{item.account}</td>
                            <td>{item.amount}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default BalanceSheet;