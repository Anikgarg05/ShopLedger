# ShopLedger: Smart Business & Credit Management (MERN)

A shopkeeper registers, adds customers, records **credit** (goods given on credit) and **payments** (money received), and sees outstanding balances, history and charts.

## Structure
```
shopledger/
├── server/
│   ├── src/
│   │   ├── config/db.js              MongoDB connection
│   │   ├── models/                   User, Customer, Transaction (Mongoose schemas)
│   │   ├── controllers/              auth, customer, transaction, dashboard logic
│   │   ├── services/balance.js       balance = credit − debit (aggregation)
│   │   ├── middleware/               auth (JWT), errorHandler
│   │   ├── routes/index.js           URL → controller map
│   │   ├── utils/asyncHandler.js
│   │   ├── app.js                    Express app (importable by tests)
│   │   └── server.js                 loads env, connects DB, listens
│   └── tests/api.test.js             Jest + Supertest
└── client/
    └── src/
        ├── api.js                    fetch wrapper + formatters
        ├── context/AuthContext.jsx   login state
        ├── components/               Layout, Modal, CustomerForm
        ├── pages/                    AuthPage, Dashboard, Customers, CustomerDetail
        └── styles.css
```

## Run
```bash
cd server && cp .env.example .env     # fill MONGO_URI and JWT_SECRET
npm install && npm run dev            # http://localhost:5000
cd client && npm install && npm run dev   # http://localhost:5173
cd server && npm test                 # in-memory MongoDB
```

## API (all except /auth/* and /health need `Authorization: Bearer <token>`)
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | returns `{ token, user }` |
| GET | /api/auth/me | current user |
| GET | /api/customers?search=&status=owing\|settled | list with balances |
| POST | /api/customers | create |
| GET/PUT/DELETE | /api/customers/:id | read (with totals) / update / delete + its transactions |
| GET/POST | /api/customers/:id/transactions | history / record `{type: credit\|debit, amount, note?, date?}` |
| DELETE | /api/transactions/:id | remove a transaction |
| GET | /api/dashboard | totals, 6-month series, top debtors |

## Design decisions
- **Balance is computed, not stored**, so it can never go out of sync with the transactions.
- Every query is scoped by `user`, so one shopkeeper can never read another's data (tested).
- Passwords are hashed with bcrypt and excluded from queries by default; login errors don't reveal whether an email exists.
- Business rules: a payment cannot exceed the outstanding balance; a credit cannot be deleted if payments depend on it.

## Known limitations
- No rate limiting, email verification or password reset.
- JWT is kept in localStorage (simple, but exposed to XSS; httpOnly cookies are stronger).
- The overpayment check is not atomic, so two simultaneous payments could slip through (fix: MongoDB transactions).
- Single currency (INR), no pagination, no frontend automated tests.
