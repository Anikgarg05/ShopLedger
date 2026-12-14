const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Customer name is required'], trim: true, maxlength: [60, 'Name must be 60 characters or fewer'] },
    phone: { type: String, trim: true, match: [/^[0-9+\-\s]{7,15}$/, 'Enter a valid phone number'] },
    address: { type: String, trim: true, maxlength: [200, 'Address must be 200 characters or fewer'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
