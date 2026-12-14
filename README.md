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
shopledger-mern/
├── client/
│   └── src/
│       ├── api.js                    # fetch wrapper + formatters
│       ├── context/
│       │   └── AuthContext.jsx       # login state
│       ├── components/               # Layout, Modal, CustomerForm
│       ├── pages/                    # AuthPage, Dashboard, Customers, CustomerDetail
│       └── styles.css
├── screenshots/
│   ├── customer-detail.png           # Customer ledger detail view
│   ├── customers.png                 # Customers directory view
│   ├── dashboard.png                 # Dashboard analytics view
│   └── login.jpg                     # Login screen view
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
├── .gitignore
└── README.md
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

## Screenshots or Short Demonstration

- **GitHub Repository:** <https://github.com/Anikgarg05/ShopLedger>/<ShopLedger>>

### Login Screen
![Login Screen](screenshots/login.jpg)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Customers Directory
![Customers Directory](screenshots/customers.png)

### Customer Ledger Detail
![Customer Ledger Detail](screenshots/customer-detail.png)

## Setup and Installation Instructions

### Prerequisites

Make sure the following are installed on your system:

- **Node.js & npm** – Required to run the application.
- **MongoDB** – Either a local MongoDB instance running on `127.0.0.1:27017` or a MongoDB Atlas cluster with your IP address allowed in Network Access.
- **Git** – Required to clone the repository.

### 1. Clone the Repository

```bash
git clone <https://github.com/Anikgarg05/ShopLedger.git>
cd shopledger-mern

## 2. Create and Configure `server/.env`

First, copy the example environment file to create your local `.env` file.

**Windows Command Prompt (CMD):**

```cmd
copy server\.env.example server\.env
```

**Windows PowerShell:**

```powershell
Copy-Item server\.env.example server\.env
```

**macOS / Linux / Git Bash:**

```bash
cp server/.env.example server/.env
```

Open `server/.env` and configure the following environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopledger
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

**Note:**

- If you are using MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.
- Never commit your actual `server/.env` file or expose your database credentials and JWT secret on GitHub.
- Make sure `server/.env` is included in `.gitignore`.

## 3. Install Backend Dependencies

Open a terminal and execute:

```bash
cd server
npm install
```

## 4. Install Frontend Dependencies

Open another terminal or navigate to the client directory:

```bash
cd ../client
npm install
```

## 5. Start MongoDB (Local Installation Only)

If you are using MongoDB locally on Windows, open Command Prompt as Administrator and execute:

```cmd
net start MongoDB
```

If MongoDB is already running, you can skip this step.

**Note:** If you are using MongoDB Atlas, ensure your cluster is active and skip this step.

## 6. Run the Application

You need to run the backend and frontend in two separate terminals.

**Terminal 1 – Backend Server**

```bash
cd server
npm run dev
```

Backend API will run at:

`http://localhost:5000`

If the `dev` script is not available in your `server/package.json`, use the configured start command instead:

```bash
npm start
```

**Terminal 2 – Frontend Server**

```bash
cd client
npm run dev
```

Frontend application will run at:

`http://localhost:5173`

## 7. Verify the Application

Once both servers are running:

1. Open `http://localhost:5173` in your browser.
2. Register a new shopkeeper account or log in.
3. Add a customer to your customer list.
4. Record credit and payment transactions.
5. Verify that customer balances and transaction records are updated correctly.
6. Confirm that the application is successfully communicating with MongoDB.

**Note:** Ensure that your Vite configuration proxies `/api` requests to `http://localhost:5000`.

## 8. Run Backend Tests (Optional)

If test scripts are configured in `server/package.json`, execute:

```bash
cd server
npm test
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB database connection string |
| `JWT_SECRET` | Secret key used for JWT authentication |
| `CLIENT_URL` | Frontend application URL |

---

## Troubleshooting

- **MongoDB connection error:** Ensure MongoDB is running or verify your MongoDB Atlas connection string.
- **Port already in use:** Check whether another application is using port `5000` or `5173`.
- **Module not found:** Run `npm install` inside both the `server` and `client` directories.
- **Authentication issues:** Verify that `JWT_SECRET` is configured correctly.
- **CORS errors:** Ensure `CLIENT_URL` matches your frontend URL.

---

## Tech Stack

- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JSON Web Tokens (JWT)
- **Package Manager:** npm


Package Manager: npm
