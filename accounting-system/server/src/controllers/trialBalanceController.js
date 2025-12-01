import { pool } from '../config/database.js';

export const getTrialBalance = async (req, res) => {
  const { from, to, page = 1, pageSize = 500 } = req.query;

  // if no date range provided, use current year or all-time
  let fromDate = from || '1900-01-01';
  let toDate = to || '2099-12-31';

  try {
    console.debug('getTrialBalance params:', { from, to, fromDate, toDate, page, pageSize });

    // Fetch all active accounts from COA, exclude placeholder rows like "To be assign..."
    const [accounts] = await pool.query(
      `SELECT id, account_code, account_name, normal_balance
       FROM chart_of_accounts
       WHERE is_active = 1
         AND LOWER(account_name) NOT LIKE 'to be assign%'
       ORDER BY account_code ASC`
    );

    if (accounts.length === 0) {
      return res.json({
        from: fromDate,
        to: toDate,
        rows: [],
        totals: { total_debit: 0, total_credit: 0 },
        is_balanced: true,
      });
    }

    // For each account, compute debit/credit totals from journal entries
    const tbRows = [];
    let grandTotalDebit = 0;
    let grandTotalCredit = 0;

    for (const account of accounts) {
      // Sum debits and credits for this account in the date range
      const [sums] = await pool.query(
        `SELECT
           COALESCE(SUM(CASE WHEN je.entry_type = 'DEBIT' THEN je.amount ELSE 0 END), 0) AS total_debit,
           COALESCE(SUM(CASE WHEN je.entry_type = 'CREDIT' THEN je.amount ELSE 0 END), 0) AS total_credit
         FROM journal_entries je
         JOIN vouchers v ON je.voucher_id = v.id
         WHERE je.account_id = ? AND v.date_issued BETWEEN ? AND ?`,
        [account.id, fromDate, toDate]
      );

      const totalDebit = Number(sums[0].total_debit || 0);
      const totalCredit = Number(sums[0].total_credit || 0);

      // Compute ending balance based on normal_balance
      let endingBalance = 0;
      if (account.normal_balance && account.normal_balance.toUpperCase() === 'CREDIT') {
        endingBalance = totalCredit - totalDebit;
      } else {
        // default to DEBIT
        endingBalance = totalDebit - totalCredit;
      }

      // Determine which column to place the balance
      let debitColumn = 0;
      let creditColumn = 0;

      if (endingBalance > 0) {
        // positive balance goes in its normal side
        if (account.normal_balance && account.normal_balance.toUpperCase() === 'CREDIT') {
          creditColumn = endingBalance;
        } else {
          debitColumn = endingBalance;
        }
      } else if (endingBalance < 0) {
        // negative balance (abnormal) goes on opposite side
        if (account.normal_balance && account.normal_balance.toUpperCase() === 'CREDIT') {
          debitColumn = Math.abs(endingBalance);
        } else {
          creditColumn = Math.abs(endingBalance);
        }
      }
      // if endingBalance == 0, both columns stay 0 (skip if desired, but include for completeness)

      // only include if balance > 0 (optional: remove this condition to include zero-balance accounts)
      if (debitColumn > 0 || creditColumn > 0) {
        tbRows.push({
          account_id: account.id,
          account_code: account.account_code,
          account_name: account.account_name,
          normal_balance: account.normal_balance,
          debit: Number(debitColumn.toFixed(2)),
          credit: Number(creditColumn.toFixed(2)),
        });

        grandTotalDebit += debitColumn;
        grandTotalCredit += creditColumn;
      }
    }

    // Round totals to 2 decimals
    grandTotalDebit = Number(grandTotalDebit.toFixed(2));
    grandTotalCredit = Number(grandTotalCredit.toFixed(2));

    // Check if balanced (allow small floating point tolerance)
    const tolerance = 0.01;
    const is_balanced = Math.abs(grandTotalDebit - grandTotalCredit) < tolerance;

    res.json({
      from: fromDate,
      to: toDate,
      rows: tbRows,
      totals: {
        total_debit: grandTotalDebit,
        total_credit: grandTotalCredit,
      },
      is_balanced,
    });
  } catch (err) {
    console.error('Error fetching trial balance:', err);
    res.status(500).json({ message: 'Server error' });
  }
};