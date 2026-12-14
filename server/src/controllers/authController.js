const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { HttpError } = require('../middleware/errorHandler');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, shopName: u.shopName, email: u.email });

exports.register = asyncHandler(async (req, res) => {
  const { name, shopName, email, password } = req.body;
  const user = await User.create({ name, shopName, email, password });
  res.status(201).json({ token: sign(user._id), user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError(400, 'Email and password are required');
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  // Same message for unknown email and wrong password, so attackers can't tell which emails exist.
  if (!user || !(await user.matchesPassword(String(password)))) throw new HttpError(401, 'Incorrect email or password');
  res.json({ token: sign(user._id), user: publicUser(user) });
});

exports.me = (req, res) => res.json({ user: publicUser(req.user) });
