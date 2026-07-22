# SafeX Hostel Management System - Inventory Module

## Project Overview

The Inventory Module is part of the SafeX Hostel Management System. It allows hostel administrators to manage hostel inventory such as furniture and equipment available in different rooms.

This module provides complete CRUD (Create, Read, Update, Delete) functionality using React.js for the frontend, Flask for the backend, and SQL Server as the database.

---

## Technologies Used

### Frontend

- React.js
- Axios
- CSS
- Lucide React Icons

### Backend

- Flask
- Flask SQLAlchemy
- Flask CORS
- PyODBC

### Database

- Microsoft SQL Server (SafeXhostel)

---

## Project Structure

```
inventory/
│
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── api/
│   └── App.js
│
└── backend/
    ├── database/
    │   └── db.py
    │
    ├── models/
    │   └── inventory.py
    │
    ├── routes/
    │   └── inventory_routes.py
    │
    ├── app.py
    ├── config.py
    ├── .env
    └── requirements.txt
```

---

## Features

- View Inventory Items
- Add New Inventory Item
- Update Existing Item
- Delete Inventory Item
- Search Inventory
- SQL Server Database Integration
- REST API using Flask

---

## Database Table

Table Name:

```
InventoryItems
```

Columns:

| Column           | Type              |
| ---------------- | ----------------- |
| item_id          | INT (Primary Key) |
| item_name        | VARCHAR(50)       |
| room_id          | INT               |
| quantity         | INT               |
| condition_status | VARCHAR(20)       |

---

## API Endpoints

### Get All Items

```
GET /inventory
```

---

### Get Single Item

```
GET /inventory/<id>
```

---

### Add Item

```
POST /inventory
```

Sample JSON

```json
{
  "item_name": "Study Table",
  "room_id": 3,
  "quantity": 2,
  "condition_status": "new"
}
```

---

### Update Item

```
PUT /inventory/<id>
```

Sample JSON

```json
{
  "item_name": "Chair",
  "room_id": 2,
  "quantity": 5,
  "condition_status": "used"
}
```

---

### Delete Item

```
DELETE /inventory/<id>
```

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
```

---

### Backend Setup

Navigate to backend folder

```bash
cd inventory/backend
```

Create virtual environment

```bash
python -m venv venv
```

Activate virtual environment

Windows

```bash
venv\Scripts\activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run Flask Server

```bash
python app.py
```

Server runs on

```
http://127.0.0.1:5000
```

---

### Frontend Setup

Navigate to frontend

```bash
cd inventory/frontend
```

Install packages

```bash
npm install
```

Run React

```bash
npm start
```

React runs on

```
http://localhost:3000
```

---

## Environment Variables

Create a `.env` file inside backend folder.

Example

```
DB_SERVER=DESKTOP-MM14CKD\SQLEXPRESS
DB_NAME=SafeXhostel
DB_DRIVER=ODBC Driver 17 for SQL Server
```

---

## Required Python Packages

```
Flask
Flask-SQLAlchemy
Flask-Cors
python-dotenv
pyodbc
SQLAlchemy
```

Install using

```bash
pip install -r requirements.txt
```

---

## CRUD Operations

✔ Read Inventory

✔ Add Inventory

✔ Update Inventory

✔ Delete Inventory

✔ Search Inventory

---
