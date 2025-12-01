Purpose of the Journal Entries Module

The Journal Entries page should:

Automatically receive entries from approved vouchers.

Allow the accountant to review, edit, or manually add adjusting entries.

Show all entries in a clear Debit vs Credit format for easy balancing.

Connect each journal entry to:

A voucher (if applicable)

Accounts (from COA)

Total balance verification (Debits = Credits)

🧩 Data from the Database

Each row comes from the journal_entries table and joins related info:

Column	From	Description
ID	journal_entries.id	Entry number
Voucher No.	vouchers.voucher_number	Reference voucher
Account	chart_of_accounts.account_name	Affected account
Type	journal_entries.entry_type	DEBIT or CREDIT
Amount	journal_entries.amount	Transaction value
Prepared By	users.username	Accountant who created it
Created At	journal_entries.created_at	Timestamp
🎨 UI Layout (Prompt for Design)

Here’s a prompt-style description you can use (for React/Tailwind or Copilot):

🎨 Prompt:

Design a clean, professional “Journal Entries” page for an accounting system.
The top section includes a page title and a “+ New Journal Entry” button.
Below, show a responsive data table with columns:
[JEV No.] [Date] [Voucher No.] [Account Name] [Entry Type] [Debit] [Credit] [Prepared By] [Actions].

Use color-coded labels for entry type (green for Debit, red for Credit).

Display debit and credit amounts in separate columns, aligned right with ₱ currency symbol.

Add a search/filter bar to filter by date, voucher, or account.

Each row should have “View” and “Edit” actions.

Below the table, show a Total Debit and Total Credit footer that auto-calculates the column sums.

When viewing an entry, show a modal with detailed info: voucher link, account used, description, and who prepared it.

🧾 Example UI Layout (in table form)
JEV No.	Date	Voucher No.	Account Name	Entry Type	Debit	Credit	Prepared By	Actions
JEV-0001	2025-11-09	VCH-000001	Cash on Hands	DEBIT	₱20,000.00		Jan Bitoon	View/Edit
JEV-0001	2025-11-09	VCH-000001	Service Revenue	CREDIT		₱20,000.00	Jan Bitoon	View/Edit
JEV-0002	2025-11-09	VCH-000002	Rent Expense	DEBIT	₱5,000.00		Jan Bitoon	View/Edit
JEV-0002	2025-11-09	VCH-000002	Cash on Hands	CREDIT		₱5,000.00	Jan Bitoon	View/Edit
🧮 Behavior Logic

When a voucher is approved, its journal entries are automatically created and appear here.

When adding a manual journal entry, user must:

Select account (from COA)

Enter type (Debit/Credit)

Enter amount and description

The system ensures total debits = total credits before saving.

⚙️ Extra Features (Optional but Nice to Add)

✅ Filters by:

Voucher type (receipt/disbursement/journal)

Date range

Account type (asset/liability/etc.)

✅ Validation:

Prevent saving unbalanced entries.