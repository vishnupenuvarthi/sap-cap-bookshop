# Project Submission Report: SAP CAP Enterprise Application

**Project Name**: Enterprise Bookshop & Library Management System  
**Framework**: SAP Cloud Application Programming Model (CAP) on Node.js  
**Submission Date**: November 30, 2026  
**Developer / Trainee**: Vishnu Penuvarthi  
**Submission To**: Project Manager / Technical Lead  

---

## 🔗 Project Repository

* **GitHub Repository URL**: `[👉 PASTE YOUR GITHUB REPOSITORY LINK HERE 👈]`
* **Project Status**: Complete (100% of Sessions 1–11 completed and verified)
* **Automated Test Suite**: 10/10 Passed (`npm run test:smoke`)

---

## 1. Executive Summary

This project demonstrates an enterprise-grade cloud application developed using the **SAP Cloud Application Programming Model (CAP)** on Node.js. 

Starting from foundational relational modeling to production cloud deployment readiness, the application implements a complete **Digital Library Management System**. It features:
* Declarative domain modeling (CDS) with audit tracking (`managed`).
* Standardized **OData v4** RESTful services.
* Custom business transactions (Borrow Book API with transactional inventory management).
* Enterprise input validation guardrails (duplicate ISBN prevention, negative stock rejection).
* Role-Based Access Control (RBAC) separating administrative actions from standard members.
* Metadata-driven front-end dashboard built with **SAP Fiori Elements**.
* Production Multi-Target Application (**MTA**) packaging for deployment to **SAP BTP Cloud Foundry** and **SAP HANA Cloud**.

---

## 2. Technical Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Backend Runtime** | Node.js & SAP CAP (`@sap/cds`) | Domain-driven microservice runtime with built-in Express server |
| **Query Engine** | CAP Query Language (CQL) | Database-agnostic fluent query API replacing raw SQL |
| **Persistence** | SQLite (Dev) / SAP HANA Cloud (Prod) | In-memory relational storage with automatic CSV seed loading |
| **API Protocol** | OData v4 & REST | Standardized schema with automated metadata (`$metadata`) |
| **Security / Auth** | SAP BTP XSUAA (`xs-security.json`) | Declarative `@restrict` / `@requires` role-based permissions |
| **User Interface** | SAP Fiori Elements & SAPUI5 | Metadata-annotated List Report & Object Page floorplans |
| **DevOps / Cloud** | Cloud Foundry & MTA (`mta.yaml`) | Multi-container cloud deployment descriptor for SAP BTP |

---

## 3. Syllabus & Assignment Completion Matrix

| Session & Module | Required Milestone | Status | Key Deliverable Files |
| :--- | :--- | :---: | :--- |
| **Session 1: Introduction to CAP** | Scaffolding, architecture understanding, and folder structure | **Completed** | `package.json`, `README.md` |
| **Session 2: Core Data Services (CDS)** | Domain modeling for `Books`, `Authors`, and `Members` with aspects | **Completed** | `db/schema.cds` |
| **Session 3: Database & Sample Data** | SQLite integration and automated CSV seed loading | **Completed** | `db/data/*.csv` |
| **Session 4: Services & OData** | Projections, service exposure, and OData metadata | **Completed** | `srv/cat-service.cds` |
| **Session 5: CRUD Operations** | Custom transactional `borrowBook` action | **Completed** | `srv/cat-service.js` |
| **Session 6: Custom Business Logic** | Duplicate ISBN prevention & stock/price validations | **Completed** | `srv/cat-service.js` |
| **Session 7: Deep Operations** | Author $\rightarrow$ Books $\rightarrow$ Reviews compositions & deep inserts | **Completed** | `db/schema.cds`, `test.http` |
| **Session 8: External Services** | Integration with external REST APIs via `cds.connect.to()` | **Completed** | `srv/cat-service.js`, `package.json` |
| **Session 9: Authentication & RBAC** | Restrict book deletion exclusively to Administrators | **Completed** | `srv/cat-service.cds`, `xs-security.json` |
| **Session 10: UI Integration** | SAP Fiori Elements List Report & Object Page with criticality | **Completed** | `app/books/annotations.cds`, `manifest.json` |
| **Session 11: Deployment** | Production MTA descriptor for SAP BTP Cloud Foundry & HANA | **Completed** | `mta.yaml` |

---

## 4. Key Business Capabilities Implemented

### 1. Transactional Borrow Book API
* **Endpoint**: `POST /browse/borrowBook`
* **Logic**: Validates book existence $\rightarrow$ validates member existence $\rightarrow$ ensures stock availability $\rightarrow$ decrements inventory $\rightarrow$ logs an immutable borrowing record with timestamp.
* **Integrity**: Prevents borrowing when stock is zero, responding with an HTTP `409 Conflict`.

### 2. Business Data Validations
* **Duplicate ISBN Check**: Prevents duplicate book barcodes across the database during creation and updates.
* **Boundary Checks**: Enforces positive pricing (`price > 0`) and rejects negative inventory counts (`stock >= 0`).

### 3. Role-Based Access Control (RBAC)
* **Member (`bob`)**: Authorized to browse the catalog, inspect reviews, and borrow books. Deletion requests are rejected with `403 Forbidden`.
* **Administrator (`alice`)**: Authorized with full CRUD permissions, including record deletion (`204 No Content`).

### 4. SAP Fiori Elements Frontend
* **List Report**: Configured with dynamic filter bars (searching by ISBN, Author, Price).
* **Visual Criticality**: Color-coded stock badges (Green: >5 copies, Orange: 1–5 copies, Red: 0 copies).
* **Object Page**: Master-detail navigation displaying general information and customer review sub-tables.

---

## 5. Quality Assurance & Testing Evidence

All functionality has been verified using an automated 10-point end-to-end smoke test suite:

```text
======================================================
   CAP LEARNING HUB - AUTOMATED SMOKE TEST SUITE     
======================================================

 ✔ PASS [HTTP 200] 1. Service Metadata & Connectivity
 ✔ PASS [HTTP 200] 2. Read Books with Author Name projection
 ✔ PASS [HTTP 200] 3. Borrow Book API (Session 5 - Success Case)
 ✔ PASS [HTTP 409] 4. Borrow Book API (Session 5 - Out of Stock -> Expect 409)
 ✔ PASS [HTTP 409] 5. Prevent Duplicate ISBN (Session 6 - Expect 409 Conflict)
 ✔ PASS [HTTP 400] 6. Negative Stock Validation (Session 6 - Expect 400 Bad Request)
 ✔ PASS [HTTP 200] 7. Expand Author and Reviews (Session 7)
 ✔ PASS [HTTP 200] 8. External Service Consumption (Session 8)
 ✔ PASS [HTTP 403] 9. Authorization: Member deleting Book (Session 9 - Expect 403 Forbidden)
 ✔ PASS [HTTP 204] 10. Authorization: Admin deleting Book (Session 9 - Expect 204 No Content)

------------------------------------------------------
 Test Summary: 10 Passed | 0 Failed
------------------------------------------------------
```

---

## 6. How the Reviewer Can Run the Project

1. **Clone the repository**:
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd cap
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the application**:
   ```bash
   npm run watch
   # or: cds watch
   ```
4. **Access the application**:
   * Web UI: `http://localhost:4004/books/webapp/index.html`
   * API Metadata: `http://localhost:4004/browse/$metadata`
   * Run automated tests: `npm run test:smoke`
