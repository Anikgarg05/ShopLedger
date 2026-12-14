const mongoose = require('mongoose');

// credit = customer took goods on credit (they owe more); debit = customer paid (they owe less)
const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    type: { type: String, enum: { values: ['credit', 'debit'], message: 'Type must be credit or debit' }, required: [true, 'Type is required'] },
    amount: { type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be greater than 0'] },
    note: { type: String, trim: true, maxlength: [200, 'Note must be 200 characters or fewer'] },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
