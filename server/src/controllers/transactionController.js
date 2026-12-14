const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const { HttpError } = require('../middleware/errorHandler');
const { findOwned } = require('./customerController');
const { balanceOf, round } = require('../services/balance');

exports.list = asyncHandler(async (req, res) => {
  const customer = await findOwned(req.user._id, req.params.customerId);
  res.json(await Transaction.find({ customer: customer._id }).sort({ date: -1, createdAt: -1 }));
});

exports.create = asyncHandler(async (req, res) => {
  const customer = await findOwned(req.user._id, req.params.customerId);
  const { type, amount, note, date } = req.body;
  if (type === 'debit' && Number(amount) > 0) {
    const { balance } = await balanceOf(req.user._id, customer._id);
    if (Number(amount) > balance) throw new HttpError(400, `Payment exceeds the outstanding balance of ${balance}`);
  }
  const tx = await Transaction.create({ user: req.user._id, customer: customer._id, type, amount, note, date });
  res.status(201).json(tx);
});

exports.remove = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid transaction id');
  const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
  if (!tx) throw new HttpError(404, 'Transaction not found');
  if (tx.type === 'credit') {
    const { balance } = await balanceOf(req.user._id, tx.customer);
    if (round(balance - tx.amount) < 0) throw new HttpError(400, 'Cannot delete: payments already recorded depend on this credit');
  }
  await tx.deleteOne();
  res.status(204).end();
});
