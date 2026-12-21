# Loom & Ledger - Textile Management System

A full-stack textile management web application built using the MERN stack. Loom & Ledger centralizes workforce management, payroll, raw material inventory, suppliers, customer orders, production tasks, deliveries and customer feedback in a single role-based workspace.

**Project focus:** Payroll management, employee self-service and textile business operations.

## Project Background

The original concept was developed as a second-year university group project in 2024, with payroll management as my assigned module. In 2026, the system was rebuilt as a separate personal portfolio project, with a new codebase, expanded functionality, redesigned interface and independent database configuration.

## Application Screenshots

### Administrator Dashboard

A consolidated overview of employees, monthly payroll, pending leave requests, salary concerns, low-stock materials and open orders.

![Administrator dashboard](screenshots/dashboard.png)

### Payroll Management

Monthly salary records with gross and net salary calculations, payment status, employee search, date and status filters, CSV export and printable reports.

![Payroll management](screenshots/payroll-management.png)

### Employee Leave Request

An employee's self-service workspace for submitting medical, annual or other leave requests and tracking approval status.

![Employee leave request](screenshots/employee-leave-request.png)

## Key Features

### Workforce and Payroll Management

- Create, view, update and remove employee records, including departments, designations and basic salaries.
- Calculate monthly gross and net salary using basic salary, allowances, overtime and deductions.
- Maintain one salary record per employee and month, with Draft and Paid statuses.
- Search payroll by employee ID or name, filter by month and status, and export reports.
- Manage medical leave, annual leave and other leave requests with approval or rejection.
- Allow employees to raise salary concerns and view payroll manager responses.

### Textile Business Operations

| Module | Functionality |
| --- | --- |
| Supplier Management | Maintain supplier details, contact information and supplied materials. |
| Inventory Management | Track raw materials, quantities, units, costs and reorder thresholds. |
| Order Management | Maintain customer orders, calculated order totals, deadlines and production status. |
| Production Task Management | Assign tasks to employees, associate tasks with orders and track deadlines and progress. |
| Delivery Management | Manage delivery details, destinations, vehicles and dispatch status. |
| Customer Feedback | Record customer feedback, ratings and review status. |
| User Management | Create, list and remove authorized accounts and associate employee accounts with employee records. |

### User Experience

- Responsive dashboard and module-based sidebar navigation.
- Shared header and footer, module search and account menu.
- Searchable records, status indicators and data-entry forms.
- Role-based access to management modules and personal employee information.

## Role-Based Access

| Function | Administrator | Payroll Manager | Employee |
| --- | --- | --- | --- |
| Dashboard | Full overview | Payroll overview | Personal overview |
| Employee records | Manage | View | — |
| Payroll | Manage | Manage | View own records |
| Leave requests | Manage | Manage | Submit and view own |
| Salary concerns | Manage | Manage | Submit and view own |
| Suppliers, inventory, orders, tasks, deliveries and feedback | Manage | — | — |
| User accounts | Manage | — | — |

Authorization is enforced by the Express API as well as the frontend. Employees are restricted to their own salary, leave and concern records.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, Vite, JavaScript (JSX), CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas / MongoDB, Mongoose ODM |
| Authentication | JSON Web Tokens (JWT), bcrypt, HTTP-only cookies |
| API | RESTful JSON API |
| Testing | Node.js test runner |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart LR
    A["React Frontend"] -->|"HTTP / JSON"| B["Express REST API"]
    B --> C["Authentication and Role Authorization"]
    C --> D["Business Logic and Mongoose Models"]
    D --> E[("MongoDB Database")]
```

The frontend requests authenticated data from the backend. Express handles access control and business logic, while Mongoose manages document validation, relationships and database persistence.

## Payroll Calculation

```text
Gross Salary = Basic Salary + Allowances + Overtime
Net Salary   = Gross Salary - Deductions
```

Calculations are performed on the server, with a live preview available in the payroll form. Duplicate salary records for the same employee and month are prevented by a database index. All amounts are displayed in Sri Lankan rupees (LKR).

## Local Setup

### Prerequisites

- Node.js 20 or later (a supported LTS release is recommended)
- npm and Git
- A personal MongoDB Atlas cluster or a local MongoDB server

### 1. Clone the Repository

```bash
git clone https://github.com/NipuniPrabodhya/Textile_Management_System.git
cd Textile_Management_System
```

### 2. Configure the Backend

Open a terminal from the project root.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Update the local `backend/.env` file with your own configuration:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/loom_ledger_demo
JWT_SECRET=YOUR_RANDOM_SECRET
PORT=5000
SEED_PASSWORD=YOUR_PRIVATE_DEMO_PASSWORD
DNS_SERVERS=
```

For MongoDB Atlas, use your own cluster connection string and a **new, separate demo database**, such as `loom_ledger_demo`. Configure database user permissions and network access in Atlas.

Generate a new JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`. Choose a private seed password of at least 12 characters (at most 72 bytes). On Linux or macOS, use `cp .env.example .env` instead of `Copy-Item`.

### 3. Initialize the Demo Dataset

From the backend directory:

```bash
npm run seed
```

The base seed creates fictional sample records and three demo accounts. To populate the application with a larger dataset, run the optional bulk seed script:

```bash
node src/seed-demo.js --confirm-db=loom_ledger_demo
```

Replace the confirmation value with the database name in your own `MONGO_URI`. The script creates up to 312 additional fictional records on a fresh demo dataset, including 24 employee profiles, 24 employee accounts and 72 salary records covering three months. Existing matching records are skipped rather than replaced.

> Use demo seeding only against a dedicated test database. Do not seed a production or shared university database.

### 4. Start the Backend

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Confirm that MongoDB is connected before starting the frontend. The health endpoint is available at `/api/health`.

### 5. Start the Frontend

In a **second terminal**, from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in a browser. Keep both development servers running.

### Demo Accounts

| Role | Email |
| --- | --- |
| Administrator | `admin@example.test` |
| Payroll Manager | `payroll@example.test` |
| Employee | `amaya@example.test` |

The additional demo employee accounts use emails from `demo.employee.101@example.test` through `demo.employee.124@example.test`.

Use the private `SEED_PASSWORD` configured when the accounts were created. Changing the environment variable later does not reset an existing account's password.

## Project Structure

```text
Textile_Management_System/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── seed.js
│   │   ├── seed-demo.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── layout.css
│   │   ├── modules.js
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Testing and Build

Run the backend tests:

```bash
cd backend
npm test
```

The tests cover salary calculations, invalid amounts and deductions, payroll month validation, leave date validation and order totals.

Build the frontend (from the project root):

```bash
cd frontend
npm run build
```

Run `npm audit` in each directory before deploying. For an offline validation of the larger demonstration dataset, run `node src/seed-demo.js --dry-run` from the backend directory.

## Security and Project Scope

- Sensitive credentials are stored in an ignored local `.env` file; example configuration is provided separately.
- Passwords are hashed using bcrypt, and authentication tokens are stored in HTTP-only cookies.
- Access to records is checked on the server. Relationships and data values are validated before saving.
- This is a portfolio and demonstration application, not production payroll software. Statutory deductions, tax calculations, bank payments and automatic stock consumption are outside the current scope. Payment and delivery statuses are internal records, not external payment or courier integrations.
- A production deployment requires further security testing, access auditing, HTTPS, unique user passwords and removal of demo accounts.

## Author

**Nipuni Prabodhya**  
[GitHub Profile](https://github.com/NipuniPrabodhya)
