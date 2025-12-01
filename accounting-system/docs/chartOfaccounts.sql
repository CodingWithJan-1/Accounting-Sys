new 

CREATE TABLE chart_of_accounts (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  account_code VARCHAR(20) NOT NULL UNIQUE,
  account_name VARCHAR(100) NOT NULL,
  account_type ENUM(
    'ASSET',
    'LIABILITY',
    'EQUITY',
    'INCOME',
    'EXPENSE',
    'CONTRA - ASSET',
    'CONTRA - EQUITY'
  ) NOT NULL,
  normal_balance ENUM('DEBIT', 'CREDIT') NOT NULL,
  debit_effect ENUM('INCREASE', 'DECREASE') DEFAULT 'INCREASE',
  credit_effect ENUM('INCREASE', 'DECREASE') DEFAULT 'DECREASE',
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
