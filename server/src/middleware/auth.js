const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { HttpError } = require('./errorHandler');

module.exports = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new HttpError(401, 'Authentication required');
  const { id } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  const user = await User.findById(id);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  req.user = user;
  next();
});
