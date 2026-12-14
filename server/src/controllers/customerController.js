const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const { HttpError } = require('../middleware/errorHandler');
const { balancesByCustomer, balanceOf } = require('../services/balance');

// Fixed regex escape sequence
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fields = ({ name, phone, address }) => ({ name, phone, address });

exports.findOwned = async (userId, id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid customer id');
  const customer = await Customer.findOne({ _id: id, user: userId });
  if (!customer) throw new HttpError(404, 'Customer not found');
  return customer;
};

exports.list = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filter = { user: req.user._id };
  if (search) {
    const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ name: rx }, { phone: rx }];
  }
  const customers = await Customer.find(filter).sort({ name: 1 }).lean();
  const balances = await balancesByCustomer(req.user._id, customers.map((c) => c._id));
  let rows = customers.map((c) => ({ ...c, balance: balances.get(String(c._id))?.balance || 0 }));
  if (status === 'owing') rows = rows.filter((c) => c.balance > 0);
  if (status === 'settled') rows = rows.filter((c) => c.balance === 0);
  res.json(rows);
});

exports.create = asyncHandler(async (req, res) => {
  const customer = await Customer.create({ ...fields(req.body), user: req.user._id });
  res.status(201).json({ ...customer.toObject(), balance: 0 });
});

exports.get = asyncHandler(async (req, res) => {
  const customer = await exports.findOwned(req.user._id, req.params.id);
  const totals = await balanceOf(req.user._id, customer._id);
  res.json({ ...customer.toObject(), ...totals });
});

exports.update = asyncHandler(async (req, res) => {
  const customer = await exports.findOwned(req.user._id, req.params.id);
  Object.entries(fields(req.body)).forEach(([k, v]) => v !== undefined && (customer[k] = v));
  await customer.save();
  res.json(customer);
});

exports.remove = asyncHandler(async (req, res) => {
  const customer = await exports.findOwned(req.user._id, req.params.id);
  await Transaction.deleteMany({ customer: customer._id });
  await customer.deleteOne();
  res.status(204).end();
});