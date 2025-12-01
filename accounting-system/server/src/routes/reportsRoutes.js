const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

// Route to get the balance sheet
router.get('/balance-sheet', reportController.getBalanceSheet);

// Route to get the income statement
router.get('/income-statement', reportController.getIncomeStatement);

// Route to get the trial balance
router.get('/trial-balance', reportController.getTrialBalance);

module.exports = router;