const Report = require('../models/Report');

// Generate Balance Sheet
exports.generateBalanceSheet = async (req, res) => {
    try {
        const balanceSheet = await Report.getBalanceSheet();
        res.status(200).json(balanceSheet);
    } catch (error) {
        res.status(500).json({ message: 'Error generating Balance Sheet', error });
    }
};

// Generate Income Statement
exports.generateIncomeStatement = async (req, res) => {
    try {
        const incomeStatement = await Report.getIncomeStatement();
        res.status(200).json(incomeStatement);
    } catch (error) {
        res.status(500).json({ message: 'Error generating Income Statement', error });
    }
};

// Generate Trial Balance
exports.generateTrialBalance = async (req, res) => {
    try {
        const trialBalance = await Report.getTrialBalance();
        res.status(200).json(trialBalance);
    } catch (error) {
        res.status(500).json({ message: 'Error generating Trial Balance', error });
    }
};