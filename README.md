# SafeX Hostel Management System

A full-stack Hostel Management System built as part of the **SafeX Solutions Internship — Week 2 Group Project (Group 48)**.

The system is split into independent modules, each handling one part of hostel operations — student records, room allocation, fee tracking, complaints, inventory, and visitor management — all connected through a shared dashboard.

---

## 📌 Project Overview

| | |
|---|---|
| **Project** | Hostel Management System |
| **Organization** | SafeX Solutions |
| **Group** | 48 |
| **Team size** | 5 members |
| **Tech stack** | React, Flask, Microsoft SQL Server |

---

## 👥 Team & Modules

| Member | Module |
|---|---|
| Aimen | Complaints Module + Database + Login Screens |
| Farwa | Fee Tracking Module + Dashboard |
| Malaika | Student Records Module |
| Huriya | Room Allocation Module |
| Wafa | Inventory Module |

Each member builds their assigned module end-to-end (frontend + backend), all connecting to one shared SQL Server database.

---

## 🗂️ Repository Structure

```
SafeX-Hostel-Management-System/
│
├── database/
│   └── database.sql              # Full schema + seed data (SQL Server)
│
├── dashboard/
│   ├── frontend/                 # React — sidebar, stat cards, activity feed, charts
│   └── backend/                  # Flask API — summary stats, activities, overview data
│
├── student-records/
│   ├── frontend/
│   └── backend/
│
├── fee-tracking/
│   ├── frontend/                 # React — fee list, add payment form, filters
│   └── backend/                  # Flask API — CRUD for FeePayments
│
├── complaints/
│   ├── frontend/
│   └── backend/
│
├── inventory/
│   ├── frontend/
│   └── backend/
│
└── room-allocation/
    ├── frontend/
    └── backend/
```

Every module folder is a **self-contained project** — its own `package.json` (frontend) and its own Python virtual environment (backend). They all read from and write to the same shared database.

---

## 🖥️ Design System (Shared Across All Modules)

To keep every module looking like one product, all frontends follow the same visual language:

- **Theme:** Dark background (`#0d0d12`), soft multicolor accents (purple, blue, green, amber, pink)
- **Font:** Inter
- **Layout:** Fixed left sidebar (Dashboard, Students, Rooms, Fees, Inventory, Attendance, Visitors, Complaints, Notice board, Reports, Settings) + top bar (search, notifications, profile) + content area
- **Components:** Rounded cards, pill-shaped status badges (green = good/paid/resolved, yellow = pending/in-progress, red = overdue/open)

Each module builds only its **content area** using this shared style, so when modules are combined later (via React Router), the whole app looks consistent.

---

## 🗄️ Database

- **Engine:** Microsoft SQL Server (local instance)
- **Database name:** `SafeXhostel`
- **Schema file:** [`database/database.sql`](./database/database.sql)

### Core tables
`Users`, `Floors`, `Rooms`, `Residents`, `Staff`

### Module tables
`RoomAllocations`, `WaitingList`, `FeePayments`, `Complaints`, `Visitors`, `InventoryItems`

To set up the database locally:
1. Install SQL Server (Express edition is fine) and SSMS or the VS Code **SQL Server (mssql)** extension
2. Open `database/database.sql`
3. Connect to your local server and run the script (Execute Query) — this creates the `SafeXhostel` database, all tables, and seed/test data

---

## ⚙️ Running a Module Locally

Every module follows the same two-part setup: a **Flask backend** talking to SQL Server, and a **React frontend** talking to that backend over `fetch`.

### Backend (Flask)

```
cd <module-name>/backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
python app.py
```

Each module's backend runs on its **own port** so multiple modules can run side by side during development:

| Module | Backend Port |
|---|---|
| Dashboard | 5000 |
| Fee Tracking | 5001 |
| *(others as they're built — pick the next free port, e.g. 5002, 5003...)* |

You'll need a `.env` file in each backend folder (not committed to GitHub — see below) with your SQL Server connection details:

```
DB_SERVER=localhost
DB_NAME=SafeXhostel
DB_USER=
DB_PASSWORD=
```

Leave `DB_USER`/`DB_PASSWORD` blank if using Windows Authentication.

### Frontend (React)

```
cd <module-name>/frontend
npm install
npm start
```

Opens at `http://localhost:3000`.

---

## 🚫 What NOT to Commit (`.gitignore`)

These are recreated automatically on each machine and should never be pushed:

```
node_modules/      # Frontend dependencies (npm install rebuilds this)
venv/              # Backend virtual environment (pip install rebuilds this)
.env               # Contains database credentials — sensitive
__pycache__/
*.pyc
```

Each teammate creates their own local `.env` using the template above.

---

## 🔀 Git Workflow

1. Pull the latest changes before starting work:
   ```
   git pull origin main
   ```
2. Work only inside your own module folder to avoid conflicts.
3. Stage, commit, and push:
   ```
   git add .
   git commit -m "Short description of what you did"
   git push origin main
   ```
