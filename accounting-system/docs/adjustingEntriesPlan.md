Here are the final, clean, production-ready SQL tables for implementing Adjusting Entries inside your accounting system.

These tables will not break your current logic and follow proper accounting structure.

✅ 1. adjusting_vouchers Table

This is the header of each adjusting entry batch (like an AV form).

CREATE TABLE adjusting_vouchers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    adjusting_voucher_no VARCHAR(20) NOT NULL UNIQUE,   -- e.g., AV-000001
    date DATE NOT NULL,
    description TEXT DEFAULT NULL,                      -- general purpose
    prepared_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (prepared_by) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

✅ 2. adjusting_entries Table

This contains the individual debit & credit lines for every adjusting voucher.

CREATE TABLE adjusting_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    adjusting_voucher_id INT NOT NULL,
    account_id CHAR(36) NOT NULL,                       -- references COA
    entry_type ENUM('DEBIT', 'CREDIT') NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    description TEXT DEFAULT NULL,                      -- particulars
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (adjusting_voucher_id) REFERENCES adjusting_vouchers(id)
        ON DELETE CASCADE ON UPDATE CASCADE,

    FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

✅ 3. Optional (Recommended) Update to general_ledger

This helps your GL distinguish between:

Normal journal entries

Adjusting entries

ALTER TABLE general_ledger
ADD COLUMN source_type ENUM('JE', 'ADJ') DEFAULT 'JE',
ADD COLUMN source_id VARCHAR(20) DEFAULT NULL;

Example:

For normal entries → source_type = 'JE', source_id = JEV-000045

For adjusting entries → source_type = 'ADJ', source_id = AV-000003

📌 How It Connects (Workflow Overview)
When user submits an adjusting voucher:

Insert into adjusting_vouchers

Insert lines into adjusting_entries

For each line:

Insert to general_ledger

Mark it as source_type = 'ADJ'

Put the adjusting voucher number in source_id

⭐ This setup gives you:

✔ Fully working Adjusting Entries module
✔ Can generate Adjusted Trial Balance automatically
✔ Posting flows cleanly into General Ledger
✔ NO conflict with your vouchers or journal entries
✔ Clean ERD and easy UI integration    

ADJUSTING ENTRIES MODULE — FINAL IMPLEMENTATION PLAN
1️⃣ Add “Adjusting Voucher” Table

Instead of mixing them with regular vouchers, create a separate table:

adjusting_vouchers
adjusting_voucher_id (PK)
adjusting_voucher_no (AV-000001)
date
prepared_by
description (overall purpose of adjustment)

adjusting_entries (similar to journal_entries)
adj_entry_id (PK)
adjusting_voucher_id (FK)
account_id
entry_type (DEBIT / CREDIT)
debit
credit
description (particulars)

2️⃣ UI/UX (Front End)
Add a menu item:

📌 Adjusting Entries

Inside the page:

Create Adjusting Voucher

Add multiple debits & credits

Must enforce: Total Debit = Total Credit

Save

Very similar to your Journal Entry UI.

3️⃣ Posting Logic (Backend)
When saving adjusting entries → post to GL automatically

Your current GL posting is:

journal_entries → general_ledger


Now expand to:

journal_entries → general_ledger
adjusting_entries → general_ledger


So GL contains:

Regular JE

Adjusting JE

This allows all reports to read from the same source.

GL fields MUST include:
source: "JE" or "ADJ"
source_id: voucher_no or adjusting_voucher_no

4️⃣ Updated Trial Balance Calculation
Old TB logic:
sum(JE.debit) and sum(JE.credit)

New TB logic:
sum(JE + ADJ debits), sum(JE + ADJ credits)


Meaning:

TB includes adjusting entries → it becomes the Adjusted Trial Balance.

Your system can show:

Option A (simple)

Show only adjusted TB (JE + ADJ combined)

Option B (professional)

Show:

Unadjusted TB (JE only)

Adjustments (ADJ only)

Adjusted TB (JE + ADJ)

5️⃣ Accounting Cycle Integration

Adjusting entries become the bridge to financial statements:

✔ Income Statement uses adjusted balances
✔ Owner’s Equity uses adjusted balances
✔ Balance Sheet uses adjusted balances

6️⃣ Closing Entries (IF REQUIRED by instructor)

Once adjustments are posted, you can allow:

📌 Close Revenue
📌 Close Expenses
📌 Close Withdrawals

But that is optional for many school projects.

7️⃣ Why This Approach is the Best

No need for new GL table ✔

No breaking existing JE logic ✔

No conflict with existing TB ✔

Supports classic accounting cycle ✔

Cleaner database design ✔

⭐ Perfect Workflow for Your System

The cycle will look like this:

Regular JE → GL → Unadjusted TB
Adjusting Entries → GL → Adjusted TB
Adjusted TB → IS, SOE, BS
Closing Entries → Post-Closing TB