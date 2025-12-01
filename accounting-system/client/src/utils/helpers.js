accounting-system
├── client
│   ├── src
│   │   ├── components
│   │   │   ├── auth
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── dashboard
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── journal
│   │   │   │   ├── JournalEntry.jsx
│   │   │   │   └── JournalList.jsx
│   │   │   ├── ledger
│   │   │   │   ├── GeneralLedger.jsx
│   │   │   │   └── SubsidiaryLedger.jsx
│   │   │   ├── reports
│   │   │   │   ├── BalanceSheet.jsx
│   │   │   │   ├── IncomeStatement.jsx
│   │   │   │   └── TrialBalance.jsx
│   │   │   └── shared
│   │   │       ├── Header.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── Footer.jsx
│   │   ├── hooks
│   │   │   └── useAuth.js
│   │   ├── services
│   │   │   └── api.js
│   │   ├── utils
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   └── index.jsx
│   ├── package.json
│   └── tailwind.config.js
├── server
│   ├── src
│   │   ├── controllers
│   │   │   ├── authController.js
│   │   │   ├── journalController.js
│   │   │   ├── ledgerController.js
│   │   │   └── reportController.js
│   │   ├── models
│   │   │   ├── Account.js
│   │   │   ├── Journal.js
│   │   │   ├── Ledger.js
│   │   │   └── User.js
│   │   ├── routes
│   │   │   ├── auth.js
│   │   │   ├── journal.js
│   │   │   ├── ledger.js
│   │   │   └── reports.js
│   │   ├── config
│   │   │   └── database.js
│   │   ├── middleware
│   │   │   └── auth.js
│   │   └── app.js
│   └── package.json
├── .gitignore
└── README.md