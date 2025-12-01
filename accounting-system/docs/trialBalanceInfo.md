
    Here is your clean, final, complete implementation plan for the Trial Balance Module — no extra tables, fully automated, minimal but correct accounting logic.

✅ TRIAL BALANCE – FINAL IMPLEMENTATION PLAN
1. PURPOSE OF TRIAL BALANCE

The Trial Balance is used to check:

✔ total debits == total credits
✔ balances per account as of a date range

It does NOT store data.
It is computed live based on all Journal Entries.

✅ 2. DATA SOURCE

The Trial Balance will use ONLY these tables:

journal_entries

account_id

entry_type (DEBIT/CREDIT)

amount

chart_of_accounts

id

account_code

account_name

normal_balance

Everything comes from these two.

✅ 3. HOW THE SYSTEM WILL CALCULATE IT

For each account in COA:

Step 1 — Fetch all JE rows for that account (filtered by date, if provided).
SELECT * 
FROM journal_entries
WHERE account_id = {coa.id}

Step 2 — Sum debits and credits:
total_debit = SUM(amount WHERE entry_type = 'DEBIT')
total_credit = SUM(amount WHERE entry_type = 'CREDIT')

Step 3 — Compute account balance:

If normal balance = DEBIT:

ending_balance = total_debit - total_credit


If normal balance = CREDIT:

ending_balance = total_credit - total_debit

Step 4 — Trial Balance Output Row:
Account Code | Account Name | Debit | Credit


Balance placement rules:

If ending balance > 0 → put value under its normal side

DEBIT normal → Debit column

CREDIT normal → Credit column

If zero → leave both blank

If negative → means account is “abnormal”—show it on the opposite column

✅ 4. UI DESIGN (TRIAL BALANCE PAGE)
Filters:

Start Date

End Date

Generate Button

Table Columns:

| Account Code | Account Name | Debit | Credit |

Bottom:

Total Debit

Total Credit

Should match. 

