Chart of Accounts Integration Plan
🎯 Purpose

The Chart of Accounts (COA) defines every account in your accounting system — it’s used when recording:

Vouchers

Journal Entries

Adjusting Entries

Trial Balance

Financial Reports

Every transaction will reference one or more of these accounts (via their IDs or codes).

How It Works in the System
🧩 1. Admin Access

Admin can view, edit, or deactivate any account.

Can add new GL/SL accounts if needed.

Can categorize accounts (Asset, Liability, Equity, etc.)

👨‍💼 2. Accountant Access

Accountant can view COA and select accounts when:

Creating vouchers

Recording adjusting entries

Generating reports

Cannot edit or delete — only use existing ones.

🔁 Relationships to Other Tables
Table	Relation	Purpose
vouchers	voucher.account_id → chart_of_accounts.account_id	Each transaction line links to an account
ledger	ledger.account_id → chart_of_accounts.account_id	Ledger entries use this COA to group accounts
reports	Uses COA categories	Generate income statement, balance sheet by grouping element (Asset, Liability, Equity, etc.)

⚙️ Features to Include:
Feature	Description
➕ Add Account	Form to add new GL/SL accounts (with fields like account_name, gl_code, element, normal_balance).
✏️ Edit Account	Allow editing name, type, or status.
🚫 Deactivate Account	Toggle active/inactive instead of deleting.
🔍 Search/Filter	Filter by account type (Asset, Liability, Expense, etc.)
📋 View Accounts Table	Show paginated list of all accounts, their codes, and categories.

Voucher flow

Step	Action	System Process
1. Create Voucher	Accountant fills form: payee, type, amount, description	Inserts into vouchers table
2. Add Accounts (Journal Lines)	User selects debit/credit accounts from COA	Stores in journal_entries table referencing this voucher
3. Review Voucher	Displays total debit = credit check	Validation before posting
4. Post Voucher	Accountant or admin approves posting	Creates entries in general_ledger
5. Status Update	Voucher status set to POSTED	Locks editing

Method	Endpoint	Description
POST /api/vouchers	Create new voucher	
GET /api/vouchers	Fetch all vouchers	
GET /api/vouchers/:id	Get specific voucher	
PUT /api/vouchers/:id	Update voucher	
DELETE /api/vouchers/:id	Delete voucher (if not posted)

. Example JSON Flow
Create Voucher
POST /api/vouchers
{
  "voucher_no": "2025-01-0001",
  "type": "CASH_RECEIPT",
  "payee": "Land Bank",
  "particulars": "Initial Investment",
  "total_amount": 157000,
  "prepared_by": 2
}

Add Journal Entries
POST /api/journal-entries
{
  "voucher_id": 1,
  "account_id": "uuid-of-cash-lbp",
  "entry_type": "DEBIT",
  "amount": 157000,
  "prepared_by": 2
}

✅ 6. Validation Rules

Before posting:

Debit total must equal credit total.

Voucher must have at least two entries (one debit, one credit).

COA accounts must be active (is_active = 1).