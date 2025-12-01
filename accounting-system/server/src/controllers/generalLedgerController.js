import { pool } from '../config/database.js';
 
 export const getGeneralLedger = async (req, res) => {
  const { account_id, from, to, page = 1, pageSize = 100 } = req.query;

  if (!account_id) return res.status(400).json({ message: 'account_id is required' });
  if (!from || !to) return res.status(400).json({ message: 'from and to dates are required (YYYY-MM-DD)' });

  try {
    // Debug log incoming params
    console.debug('getGeneralLedger params:', { account_id, from, to, page, pageSize });

    // Try to find account by id first, fall back to searching by account_name
    let account = null;
    const [acctById] = await pool.query(
      'SELECT id, account_name, account_code, normal_balance FROM chart_of_accounts WHERE id = ? LIMIT 1',
      [account_id]
    );
    if (acctById.length) {
      account = acctById[0];
    } else {
      const [acctByName] = await pool.query(
        'SELECT id, account_name, account_code, normal_balance FROM chart_of_accounts WHERE account_name = ? LIMIT 1',
        [account_id]
      );
      if (acctByName.length) account = acctByName[0];
    }
    if (!account) return res.status(404).json({ message: 'Account not found' });

    // compute opening totals (before `from` date) - use account.id (resolved)
    const [openingRows] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN je.entry_type = 'DEBIT' THEN je.amount ELSE 0 END),0) AS total_debit,
         COALESCE(SUM(CASE WHEN je.entry_type = 'CREDIT' THEN je.amount ELSE 0 END),0) AS total_credit
       FROM journal_entries je
       JOIN vouchers v ON je.voucher_id = v.id
       WHERE je.account_id = ? AND v.date_issued < ?`,
      [account.id, from]
    );
    const totalDebitBefore = Number(openingRows[0].total_debit || 0);
    const totalCreditBefore = Number(openingRows[0].total_credit || 0);

    // opening balance expressed in account's normal side
    const openingBalance =
      (account.normal_balance && account.normal_balance.toUpperCase() === 'CREDIT')
        ? totalCreditBefore - totalDebitBefore
        : totalDebitBefore - totalCreditBefore;

    // fetch transaction rows in range (paged)
    const offset = (Number(page) - 1) * Number(pageSize);
    const [rows] = await pool.query(
      `SELECT
         je.id AS journal_id,
         v.id AS voucher_id,
         v.date_issued AS date,
         v.payee,
         je.description AS particulars,
         v.jev_number AS jev_no,
         CASE WHEN je.entry_type = 'DEBIT' THEN je.amount ELSE 0 END AS debit,
         CASE WHEN je.entry_type = 'CREDIT' THEN je.amount ELSE 0 END AS credit
       FROM journal_entries je
       JOIN vouchers v ON je.voucher_id = v.id
       WHERE je.account_id = ? AND v.date_issued BETWEEN ? AND ?
       ORDER BY v.date_issued ASC, v.id ASC, je.id ASC
       LIMIT ? OFFSET ?`,
      [account.id, from, to, Number(pageSize), Number(offset)]
    );

    // compute running balance in JS
    let running = Number(openingBalance || 0);
    const normalIsCredit = (account.normal_balance && account.normal_balance.toUpperCase() === 'CREDIT');
    const formattedRows = [];
    let totalDebit = 0;
    let totalCredit = 0;

    for (const r of rows) {
      const debit = Number(r.debit || 0);
      const credit = Number(r.credit || 0);
      totalDebit += debit;
      totalCredit += credit;

      // delta relative to account normal side
      const delta = normalIsCredit ? (credit - debit) : (debit - credit);
      running = Number((running + delta).toFixed(2)); // keep two decimals

      formattedRows.push({
        journal_id: r.journal_id,
        voucher_id: r.voucher_id,
        date: r.date,
        payee: r.payee,
        particulars: r.particulars,
        jev_no: r.jev_no,
        debit: debit,
        credit: credit,
        running_balance: running,
      });
    }

    // totals for the period
    const totals = { totalDebit: Number(totalDebit.toFixed(2)), totalCredit: Number(totalCredit.toFixed(2)) };

    res.json({
      account: {
        id: account.id,
        name: account.account_name,
        code: account.account_code || null,
        normal_balance: account.normal_balance,
      },
      openingBalance: Number(openingBalance.toFixed(2)),
      rows: formattedRows,
      totals,
      page: Number(page),
      pageSize: Number(pageSize),
    });
  } catch (err) {
    console.error('Error fetching general ledger:', err);
    res.status(500).json({ message: 'Server error' });
  }
};