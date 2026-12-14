const Transaction = require('../models/Transaction');

const round = (n) => Math.round(n * 100) / 100;

// Balance = total credit - total debit. Computed from transactions so it can never drift out of sync.
async function balancesByCustomer(userId, customerIds) {
  const match = { user: userId };
  if (customerIds) match.customer = { $in: customerIds };
  const rows = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$customer',
        credit: { $sum: { $cond: [{ $eq: ['$type', 'credit'] }, '$amount', 0] } },
        debit: { $sum: { $cond: [{ $eq: ['$type', 'debit'] }, '$amount', 0] } },
      },
    },
  ]);
  return new Map(rows.map((r) => [String(r._id), { credit: round(r.credit), debit: round(r.debit), balance: round(r.credit - r.debit) }]));
}

async function balanceOf(userId, customerId) {
  const map = await balancesByCustomer(userId, [customerId]);
  return map.get(String(customerId)) || { credit: 0, debit: 0, balance: 0 };
}

module.exports = { balancesByCustomer, balanceOf, round };
