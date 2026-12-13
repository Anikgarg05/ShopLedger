# ShopLedger

**ShopLedger** is a full-stack MERN customer credit and ledger management web application built for shopkeepers to track credit extended to customers, payments received, outstanding balances, top debtors, and monthly credit-versus-payment trends.

## Features and Functionality

- **User Authentication & Protected Routes:** Supports user registration and login with token-based session handling (`AuthContext`), automatic redirect to `/login` for unauthenticated users, and shop/user profile display in the navigation sidebar.
- **Dashboard Analytics:** Displays the total outstanding balance across customers, how many customers currently owe money out of total customers, credit given and payments received in the current month, a 6-month bar chart (`Recharts`), and a "Who owes the most" breakdown.
- **Customer Directory & Filtering:** Allows creating, editing, viewing, and deleting customers, with debounced search by name or phone and status filtering (`All customers`, `Owing money`, `Settled`).
- **Transaction Ledger (`credit` & `debit`):** Lets shopkeepers record credit given or payments received with an amount (`₹`), date, and optional note, inspect chronological customer transaction history, and delete transactions.
- **Responsive Interface:** Features a persistent desktop sidebar layout that adapts to mobile screens, formatted with Indian Rupee (`en-IN`, `INR`) currency display.

## Technologies Used

- **Frontend:** React (`^18.3.1`), React Router DOM (`^6.26.0`), Recharts (`^2.12.7`), Vite (`^5.4.0`), `@vitejs/plugin-react` (`^4.3.1`), CSS (`DM Sans` typography)
- **Backend:** Node.js, Express (`app.js` / `server.js`), MongoDB / Mongoose (`config/db.js`, `models/`, `controllers/`, `routes/`, `services/`, `middleware/`)
- **Testing & Tooling:** API test suite (`server/tests/api.test.js`), npm, Git

## Application Architecture

ShopLedger follows a client-server monorepo structure (`shopledger-mern`):

```text
shopledger-mern/
├── client/
│   ├── src/
│   │   ├── components/     # CustomerForm.jsx, Layout.jsx, Modal.jsx
│   │   ├── context/        # AuthContext.jsx
│   │   ├── pages/          # AuthPage.jsx, Dashboard.jsx, Customers.jsx, CustomerDetail.jsx
│   │   ├── api.js          # Fetch client, token helpers, INR & date formatters
│   │   ├── App.jsx         # Route definitions and Protected wrapper
│   │   ├── main.jsx        # React root & providers
│   │   └── styles.css      # Application styles & responsive rules
│   ├── index.html
│   ├── package.json
│   └── vite.config.js      # Vite dev server (port 5173) & /api proxy to http://localhost:5000
└── server/
    ├── src/
    │   ├── config/         # db.js
    │   ├── controllers/    # authController.js, customerController.js, dashboardController.js, transactionController.js
    │   ├── middleware/     # auth.js, errorHandler.js
    │   ├── models/         # Customer.js, Transaction.js, User.js
    │   ├── routes/         # index.js
    │   ├── services/       # balance.js
    │   └── utils/          # asyncHandler.js
    ├── tests/
    │   └── api.test.js
    ├── .env.example
    └── package.json
