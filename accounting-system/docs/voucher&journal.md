MariaDB [accounting_system]> select * from vouchers;
+----+--------------+----------------+-------------+----------------+--------------------+--------------+-------------+---------------------+------------+
| id | voucher_type | voucher_number | date_issued | payee          | description        | total_amount | prepared_by | created_at          | jev_number |
+----+--------------+----------------+-------------+----------------+--------------------+--------------+-------------+---------------------+------------+
| 11 | CASH RECEIPT | VCH-000001     | 2025-11-11  | Jan 3rd Bitoon | Payed chaired cash |      1500.00 |           3 | 2025-11-10 20:32:51 | JEV-000001 |
| 13 | CASH RECEIPT | VCH-000002     | 2025-11-29  | Dharyl Donio   | demo desc          |      4500.00 |           3 | 2025-11-23 15:15:22 | JEV-000002 |
+----+--------------+----------------+-------------+----------------+--------------------+--------------+-------------+---------------------+------------+
2 rows in set (0.000 sec)

MariaDB [accounting_system]> select * from journal_entries;
+----+------------+--------------------------------------+------------+---------+-------------+---------------------+----------------------------+
| id | voucher_id | account_id                           | entry_type | amount  | prepared_by | created_at          | description                |
+----+------------+--------------------------------------+------------+---------+-------------+---------------------+----------------------------+
|  7 |         11 | 6cd9b4bc-bc6f-11f0-8d1f-003711b14547 | DEBIT      | 1500.00 |           3 | 2025-11-10 20:32:51 | Debit entry for voucher :) |
|  8 |         11 | e1907513-bc73-11f0-8d1f-003711b14547 | CREDIT     | 1500.00 |           3 | 2025-11-10 20:32:51 | Credit entry for voucher   |
| 11 |         13 | 29cd33fe-bc71-11f0-8d1f-003711b14547 | DEBIT      | 4500.00 |           3 | 2025-11-23 15:15:22 | Debit entry for voucher    |
| 12 |         13 | e1907513-bc73-11f0-8d1f-003711b14547 | CREDIT     | 4500.00 |           3 | 2025-11-23 15:15:22 | Credit entry for voucher   |
+----+------------+--------------------------------------+------------+---------+-------------+---------------------+----------------------------+

in our system we used the hybrid aproach right which is it oautomatically get the value of the fields except account name and Entry type. Now i encoutered a wrong logical error ill say becuase when i try to edit a journal entry's account name which is in the journal_entries tables it is define as account_id as for my understanding, we cant change the account name because by default the values are cash on hands and service revenue which supposed to be "to be assign" or something becuase wecant know what account it is because it ist defined in the voucher. what are your thoughts?
No code first lets clarify the error i encountered.

