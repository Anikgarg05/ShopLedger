# ShopLedger: Smart Business & Credit Management (MERN)

**ShopLedger** is a full-stack MERN customer credit and ledger management web application built for shopkeepers to register, add customers, record **credit** (goods given on credit) and **payments** (money received), and view outstanding balances, transaction history, top debtors, and monthly credit-versus-payment trends.

## Features and Functionality

- **Authentication & Protected Routes:** Shopkeeper registration and login with JWT-based authentication (`Authorization: Bearer <token>`), session handling via `AuthContext`, automatic redirect to `/login` when unauthenticated, and user/shop profile display in the sidebar.
- **Dashboard Analytics:** Displays total outstanding balance across customers, count of customers owing money vs. total customers, credit given and payments received in the current month, a 6-month comparison bar chart (`Recharts`), and a "Who owes the most" list.
- **Customer Directory & Filtering:** Supports creating, viewing, updating, and deleting customers (along with their transactions), with search by name/phone and status filtering (`owing` / `settled` or `All customers` / `Owing money` / `Settled`).
- **Transaction Ledger (`credit` & `debit`):** Lets shopkeepers record credit given or payments received (`{ type: credit | debit, amount, note?, date? }`), inspect chronological customer transaction history, and delete transactions.
- **Responsive Layout & Localization:** Uses a desktop sidebar layout that adapts to smaller screens, formatted with Indian Rupee (`en-IN`, `INR`) currency display.

## Technologies Used

- **Frontend:** React (`^18.3.1`), React Router DOM (`^6.26.0`), Recharts (`^2.12.7`), Vite (`^5.4.0`), `@vitejs/plugin-react` (`^4.3.1`), CSS (`DM Sans`)
- **Backend:** Node.js, Express (`app.js` / `server.js`), MongoDB / Mongoose (`config/db.js`, `models/`, `controllers/`, `routes/`, `services/`, `middleware/`)
- **Testing & Tooling:** Jest + Supertest (`server/tests/api.test.js` with in-memory MongoDB), npm, Git

## Application Architecture

ShopLedger is organized as a client-server monorepo (`shopledger-mern` / `shopledger`):

```text
shopledger/
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection
│   │   ├── controllers/              # auth, customer, transaction, dashboard logic
│   │   ├── middleware/               # auth (JWT), errorHandler
│   │   ├── models/                   # User, Customer, Transaction (Mongoose schemas)
│   │   ├── routes/
│   │   │   └── index.js              # URL -> controller map
│   │   ├── services/
│   │   │   └── balance.js            # balance = credit - debit (aggregation)
│   │   ├── utils/
│   │   │   └── asyncHandler.js
│   │   ├── app.js                    # Express app (importable by tests)
│   │   └── server.js                 # loads env, connects DB, listens
│   ├── tests/
│   │   └── api.test.js               # Jest + Supertest
│   └── .env.example
└── client/
    └── src/
        ├── api.js                    # fetch wrapper + formatters
        ├── context/
        │   └── AuthContext.jsx       # login state
        ├── components/               # Layout, Modal, CustomerForm
        ├── pages/                    # AuthPage, Dashboard, Customers, CustomerDetail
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
