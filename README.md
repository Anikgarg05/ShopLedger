# ShopLedger

ShopLedger is a MERN-stack shop credit and customer ledger application designed to help shopkeepers track customer credit given, payments received, outstanding balances, and monthly cash/credit trends.

## Features and Functionality
- **Authentication & Protected Routes:** User registration, login, session persistence via token/context, and protected dashboard/customer routes.
- **Dashboard Overview:** Displays total outstanding balance, count of customers owing money vs. total customers, credit given and payments received this month, a 6-month bar chart, and a "Who owes the most" list.
- **Customer Management:** Add, view, edit, and delete customers, with live search by name/phone and status filtering (`All customers`, `Owing money`, `Settled`).
- **Transaction Ledger:** Record credit given or payments received with amount, date, and note; view customer transaction history; and delete individual transactions.
- **Responsive UI:** Desktop sidebar navigation and mobile-friendly responsive layout formatted for INR (`₹` / `en-IN`).

## Technologies Used
- **Frontend:** React 18, React Router DOM v6, Recharts v2, Vite v5, CSS (`DM Sans`)
- **Backend:** Node.js, Express (`app.js` / `server.js`), MongoDB / Mongoose (`config/db.js`, `models/`, `controllers/`, `routes/`, `services/`, `middleware/`)
- **Testing & Tooling:** API test suite (`server/tests/api.test.js`), npm

## Application Architecture
ShopLedger is organized as a client-server monorepo (`shopledger-mern`):
- **`client/`**: React single-page application using context state (`AuthContext`), route protection (`App.jsx`), API wrapper (`src/api.js`), reusable UI (`Layout`, `Modal`, `CustomerForm`), and pages (`AuthPage`, `Dashboard`, `Customers`, `CustomerDetail`).
- **`server/`**: REST API structure separating routes (`src/routes/index.js`), controllers (`authController`, `customerController`, `dashboardController`, `transactionController`), models (`User`, `Customer`, `Transaction`), balance/business logic (`src/services/balance.js`), middleware (`auth`, `errorHandler`), and database config (`src/config/db.js`).
- **Local Dev Proxy:** Vite runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## Setup and Installation Instructions
1. **Clone the repository:**
   ```bash
   git clone <your-public-github-repo-url>
   cd shopledger-mern
