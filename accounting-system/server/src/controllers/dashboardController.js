import { pool } from '../config/database.js';

export const getFinancialSummary = async (req, res) => {
  try {
    const [cashResult] = await pool.query(
      `SELECT SUM(balance) AS totalCash FROM chart_of_accounts WHERE account_type = 'ASSET' AND account_name LIKE 'Cash%'`
    );
    const [revenueResult] = await pool.query(
      `SELECT SUM(amount) AS totalRevenue FROM journal_entries WHERE account_type = 'INCOME' AND entry_type = 'CREDIT'`
    );
    const [expenseResult] = await pool.query(
      `SELECT SUM(amount) AS totalExpenses FROM journal_entries WHERE account_type = 'EXPENSE' AND entry_type = 'DEBIT'`
    );

    const totalCash = cashResult[0]?.totalCash || 0;
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;
    const totalExpenses = expenseResult[0]?.totalExpenses || 0;
    const netIncome = totalRevenue - totalExpenses;

    res.json({ totalCash, totalRevenue, totalExpenses, netIncome });
  } catch (err) {
    console.error('Error fetching financial summary:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getRecentVouchers = async (req, res) => {
  try {
    const [vouchers] = await pool.query(
      `SELECT id, voucher_number, voucher_type, date_issued, payee, total_amount, status
       FROM vouchers
       ORDER BY date_issued DESC
       LIMIT 5`
    );
    res.json(vouchers);
  } catch (err) {
    console.error('Error fetching recent vouchers:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getPendingActions = async (req, res) => {
  try {
    const [vouchersAwaitingApproval] = await pool.query(
      `SELECT COUNT(*) AS count FROM vouchers WHERE approved_by IS NULL`
    );
    const [unpostedJournalEntries] = await pool.query(
      `SELECT COUNT(*) AS count FROM journal_entries WHERE posted = FALSE`
    );
    const [trialBalanceIssues] = await pool.query(
      `SELECT ABS(SUM(debit) - SUM(credit)) AS imbalance FROM journal_entries`
    );

    res.json({
      vouchersAwaitingApproval: vouchersAwaitingApproval[0]?.count || 0,
      unpostedJournalEntries: unpostedJournalEntries[0]?.count || 0,
      trialBalanceIssues: trialBalanceIssues[0]?.imbalance > 0,
    });
  } catch (err) {
    console.error('Error fetching pending actions:', err);
    res.status(500).json({ message: 'Server error' });
  }
};