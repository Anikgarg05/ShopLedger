const Customer = require('../models/Customer');
const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const { balancesByCustomer, round } = require('../services/balance');

exports.summary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));

  const [customerCount, balances, monthlyRows] = await Promise.all([
    Customer.countDocuments({ user: userId }),
    balancesByCustomer(userId),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: since } } },
      { $group: { _id: { month: { $dateToString: { format: '%Y-%m', date: '$date' } }, type: '$type' }, total: { $sum: '$amount' } } },
    ]),
  ]);

  const owing = [...balances].filter(([, b]) => b.balance > 0).sort((a, b) => b[1].balance - a[1].balance);
  const totalOutstanding = round(owing.reduce((s, [, b]) => s + b.balance, 0));
  const topIds = owing.slice(0, 5).map(([id]) => id);
  const names = new Map((await Customer.find({ _id: { $in: topIds } }).select('name')).map((c) => [String(c._id), c.name]));
  const topDebtors = owing.slice(0, 5).map(([id, b]) => ({ id, name: names.get(id), balance: b.balance }));

  const monthly = Array.from({ length: 6 }, (_, i) => {
    const month = new Date(Date.UTC(since.getUTCFullYear(), since.getUTCMonth() + i, 1)).toISOString().slice(0, 7);
    const pick = (type) => round(monthlyRows.find((r) => r._id.month === month && r._id.type === type)?.total || 0);
    return { month, credit: pick('credit'), debit: pick('debit') };
  });

  res.json({
    customerCount,
    customersOwing: owing.length,
    totalOutstanding,
    thisMonth: monthly[5],
    monthly,
    topDebtors,
  });
});
