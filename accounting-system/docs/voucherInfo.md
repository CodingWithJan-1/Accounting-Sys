Layout Overview
📍 Page Header
Vouchers  |  [ + New Voucher ] button


Displays all vouchers in a table.

The “+ New Voucher” button opens a modal or form for creating one.

📋 2️⃣ Voucher List Table

| Voucher No. | Type | Date Issued | Payee | Description | Total Amount | Status | Actions |
|--------------|------|-------------|--------|--------------|---------------|---------|
| VCH-00123 | Cash Receipt | 2025-10-01 | Juan Dela Cruz | Client Payment | ₱12,500.00 | Posted | [View] [Edit] |
| VCH-00124 | Cash Disbursement | 2025-10-02 | ABC Supplies | Office Supplies | ₱3,200.00 | Pending | [View] [Edit] |

👉 The “View” button opens a Voucher Details Page (explained below).

🧮 3️⃣ Voucher Details / Creation Form

When you click “+ New Voucher” or “View,” you’ll see:

🧾 Voucher Information
Field	Type	Description
Voucher Type	Dropdown	Cash Receipt / Cash Disbursement / Journal Voucher
Voucher Number	Auto-generated (e.g., VCH-0001)	Unique identifier
Date Issued	Date picker	When the transaction occurred
Payee	Text	Recipient or client name
Description	Textarea	Transaction explanation
Prepared By	Auto-filled (logged-in accountant)	Foreign key to users
Approved By	Optional dropdown (admin/manager)	Foreign key to users
📘 Journal Entries Section (Child Table)

Each voucher has multiple journal entries (one debit + one credit minimum).

Account	Entry Type	Amount	Description	Actions
Cash	Debit	₱12,500.00	Client Payment	[x]
Service Revenue	Credit	₱12,500.00	Client Payment	[x]

✅ Features:

Select accounts from chart_of_accounts

Auto-calculate debit = credit validation

Real-time total display:

Total Debit: ₱12,500.00
Total Credit: ₱12,500.00
Status: Balanced ✅

💾 Buttons / Actions
Button	Action
Save Draft	Stores voucher and journal entries as pending
Submit for Approval	Changes status to “For Approval”
Post to Ledger	Auto-posts to general_ledger if balanced
Cancel	Returns to voucher list
⚙️ 4️⃣ Backend Flow Summary
🧠 1. Voucher Creation

Insert record into vouchers

Get generated voucher_id

Insert multiple records into journal_entries linked to that voucher

🔁 2. Posting to Ledger

When status changes to “Posted,”
each journal entry automatically creates a matching record in general_ledger.

🧩 3. COA Validation

Ensure each account_id used in journal entries exists and is active in chart_of_accounts.