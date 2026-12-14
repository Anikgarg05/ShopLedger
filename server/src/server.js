require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const { PORT = 5000, MONGO_URI, JWT_SECRET } = process.env;
if (!JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

connectDB(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`ShopLedger API on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });
