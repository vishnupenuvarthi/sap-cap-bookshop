# SAP CAP Guided Learning Hub (Sessions 1 – 9)

A complete, production-grade SAP Cloud Application Programming Model (CAP) project designed for developers transitioning from Node.js / Express to enterprise SAP development.

---

## Quick Start Commands

```bash
# 1. Install global CAP development kit (run once on your machine)
npm install -g @sap/cds-dk

# 2. Install project dependencies
npm install

# 3. Start development server with live reload & in-memory SQLite
cds watch
```

The application will start on `http://localhost:4004`.

---

## Project Structure Overview

```text
cap/
├── db/                       # Persistence Layer (Data Models & Seed Data)
│   ├── schema.cds            # Domain model definitions (Entities, Relationships, Aspects)
│   └── data/                 # Initial seed data loaded automatically into SQLite/HANA
│       ├── my.bookshop-Authors.csv
│       ├── my.bookshop-Books.csv
│       ├── my.bookshop-Members.csv
│       └── my.bookshop-Reviews.csv
├── srv/                      # Service Layer (APIs, OData Endpoints, Business Logic)
│   ├── cat-service.cds       # Service definitions, projections, and actions
│   └── cat-service.js        # Business logic event handlers (before, on, after)
├── app/                      # Front-End UI Layer (Fiori Elements, UI5, HTML5)
├── package.json              # CDS dependencies, mock authentication, & service configurations
├── xs-security.json          # SAP BTP XSUAA Security, Scopes, and Role Templates
└── test.http                 # Ready-to-run REST Client HTTP requests for all sessions
```

---

## Test Accounts (Mock Authentication)

| Username | Password | Role   | Allowed Operations |
| :--- | :--- | :--- | :--- |
| **alice** | *(any)* | `Admin` | Full access (Create, Read, Update, Delete books & authors) |
| **bob** | *(any)* | `Member`| Browse, Read, Borrow books, Create/Update reviews (Cannot Delete) |
| **carol** | *(any)* | *(none)*| Unauthorized for protected endpoints |
