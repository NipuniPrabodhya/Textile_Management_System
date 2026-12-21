# Loom & Ledger — Textile Management System

A fresh, independent MERN portfolio project developed in 2026, inspired by the scope of a second-year textile management group project from 2024. The new implementation does not import the original group's code, credentials or commit history. The original group project remains separate.

## Features

- Role-based login: administrator, payroll manager and employee.
- Employee records: registration ID, contact details, department, designation and basic salary.
- Payroll: monthly salary calculations, allowances, overtime, deductions, paid/draft status, search by employee ID/name, month/status filters, CSV export and printable reports.
- Leave management: medical, annual and other leave requests, with approval and rejection.
- Salary concerns: employee submissions and payroll manager responses.
- Suppliers and inventory: material quantities, unit cost and low-stock indicators.
- Orders, production tasks, deliveries and customer feedback.
- Role-based dashboard and responsive layout.

## Technology

- Frontend: React 18, Vite, JavaScript (JSX), CSS, Lucide icons.
- Backend: Node.js, Express, Mongoose, MongoDB, JWT, bcrypt.
- Authentication uses an HTTP-only cookie. All business data is stored in MongoDB; no SQL or phpMyAdmin is required.

## Requirements

- Node.js 22 LTS or a currently supported later LTS release (Node 20+ minimum).
- npm.
- Your own MongoDB Atlas cluster or local MongoDB server.
- VS Code or another code editor.

## Run locally (Windows PowerShell)

### 1. Open the project

Extract the ZIP into a **new** folder. Do not extract over the old group project.

Open the extracted `Textile_Management_System` folder in VS Code. There should be two folders, `backend` and `frontend`.

### 2. Configure the backend

Open a terminal at the project root:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
code .env
```

Copy your own connection string from MongoDB Atlas (Connect > Drivers). Set the database name in the URI, before the question mark. Example (placeholders only):

```dotenv
MONGO_URI=mongodb+srv://YOUR_DB_USER:YOUR_ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/textile_management_v2?retryWrites=true&w=majority
JWT_SECRET=YOUR_RANDOM_SECRET
PORT=5000
SEED_PASSWORD=YOUR_CHOSEN_DEMO_PASSWORD
DNS_SERVERS=
```

- Use your own Atlas database user and give it read/write access to the new database.
- Add your current IP address to Atlas Network Access. Do not open access to every IP unnecessarily.
- URL-encode the MongoDB username/password where necessary. For example, a slash is encoded as `%2F`, and an underscore can stay unchanged. Encode only the individual credential, not the URI.
- Use a newly generated JWT secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in your local .env.
Choose a private demo password of at least 12 characters for `SEED_PASSWORD`.
Do not commit or share .env or real secrets.

For a local MongoDB server, you can use the default example URI:
`mongodb://127.0.0.1:27017/textile_management_v2`.

If your previous Atlas SRV lookup error occurs and you have confirmed that public DNS queries work on your network, set `DNS_SERVERS=8.8.8.8,8.8.4.4` in your local .env. Otherwise leave it empty.

### 3. Seed a test database

In the backend terminal:

```powershell
npm run seed
npm run dev
```

The seed script inserts fictional sample records and accounts without deleting existing data. **Use a new, empty, personal database**, not the university database. Running the seed again does not reset account passwords or replace existing sample records.

Expected API startup:

```text
Connected to MongoDB. Database: textile_management_v2
API running on port 5000
```

Check the API by opening http://localhost:5000/api/health. Leave the terminal running.

### 4. Start the frontend

Open another terminal at the project root:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173/ in your browser. The Vite development server proxies /api requests to the backend on port 5000. Keep both terminals running.

### 5. Sign in

Use the accounts below with **your own SEED_PASSWORD**, not a fixed public password.

| Account email | Role |
| --- | --- |
| admin@example.test | Administrator |
| payroll@example.test | Payroll manager |
| amaya@example.test | Employee |

These are fictional accounts; no emails are sent.
The administrator can create additional accounts from **User accounts**.
Link an employee account to an existing employee record.

## Test payroll

1. Sign in as administrator and create an employee.
2. Open Payroll > Add salary record. Select the employee and salary month.
3. Enter basic pay 65,000, allowances 5,000, overtime 3,500, deductions 2,000.
4. Confirm gross salary is LKR 73,500 and net salary is LKR 71,500.
5. Save the record, search by employee ID, and filter by month.
6. Edit a record, mark it Paid, export CSV or print a report.
7. Sign out and sign in as the employee to check that only their own records are available and that salary edits are unavailable.
8. Submit a medical leave request and a salary concern. Sign in as payroll manager or administrator and review both.

The sample payroll records are created for the current month, so choose a different month or employee if testing with the existing seed employee.

## Roles

| Module | Administrator | Payroll manager | Employee |
| --- | --- | --- | --- |
| Employees | Manage | Read | — |
| Payroll | Manage | Manage | Own records, read only |
| Leave | Manage | Manage | Own requests, submit |
| Salary concerns | Manage | Manage | Own concerns, submit |
| Suppliers, inventory, orders, production, deliveries, feedback | Manage | — | — |
| User accounts | Create / list / delete | — | — |

This is enforced on the backend, not just by hiding frontend buttons.

## Structure

```text
Textile_Management_System/
  .gitignore
  README.md
  backend/
    .env.example
    package.json
    package-lock.json
    src/
      config/database.js
      middleware/auth.js
      models/index.js
      routes/auth.js
      routes/resources.js
      services/payroll.js
      seed.js
      server.js
    tests/
      payroll.test.js
      models.test.js
  frontend/
    package.json
    package-lock.json
    index.html
    vite.config.js
    src/
      api.js
      App.jsx
      modules.js
      main.jsx
      styles.css
      components/RecordForm.jsx
      pages/Dashboard.jsx
      pages/Login.jsx
      pages/Records.jsx
```

## Checks and build

In backend:

```powershell
npm test
npm audit
```

In frontend:

```powershell
npm run build
npm audit
```

For the local development workflow, use the two terminal commands above. A production deployment needs HTTPS and secure environment configuration. With NODE_ENV=production the Express app can serve frontend/dist, and uses Secure cookies. Build the frontend before production startup. Do not publish seeded demo accounts to a live deployment.

## GitHub (personal repository)

Create a **new, empty** repository in your personal GitHub account, for example `Loom_And_Ledger_Textile_Management`. Keep the old personal copy and university group repository untouched.

From the extracted project root:

```powershell
git init -b main
git add .
git status
git diff --cached --name-only
```

Verify that actual .env files, node_modules, and dist are not staged. The .env.example file should be included, but contains only placeholders. Then:

```powershell
git commit -m "Initialize Loom and Ledger textile management system"
git remote add origin https://github.com/YOUR_USERNAME/Loom_And_Ledger_Textile_Management.git
git push -u origin main
```

If you want a separate payroll feature branch for future changes, create it before making those changes, commit actual work and open a pull request into main. Do not manufacture historical commits or backdate work.

## Current scope and limitations

This is a portfolio/demo application, not production-ready HR or financial software.
Payroll uses the entered amounts: gross = basic + allowances + overtime; net = gross - deductions. Statutory deductions, taxes, leave-day salary effects, bank payments, payroll approval audit trail and accounting integration are not automated. Paid is a record status only. Reports reflect filtered database records.
Inventory stock is maintained manually; orders and production tasks do not automatically consume stock. Delivery and feedback are internal records; no email, GPS, courier or payment service is connected.
Account administration supports creation and deletion, not password reset or role editing. There is no public registration. Use unique strong passwords and add a password-management workflow before production use.
Record lists are intended for a small demo dataset. Add server-side pagination, audit logging, backup/restore procedures, and more extensive authorization/integration tests before production deployment.

## Verification at delivery

- Both dependency sets installed successfully and package-lock.json files are included.
- Frontend production build succeeded.
- Seven Node tests passed for salary calculations, model validation, leave dates and order totals.
- Backend JavaScript syntax checks passed.
- Browser smoke testing could not run in the build workspace because the browser binary was unavailable. The live MongoDB connection and full end-to-end workflows must be verified locally with your own database using the above instructions.
- Dependency install was performed without an audit; run the audit commands before deployment.
