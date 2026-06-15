# BookStore Management System

A modern, robust, and beautiful 3-Tier Client-Server BookStore System built using **React.js (with TypeScript & Vite)** for the presentation layer, **C# ASP.NET Core Web APIs** for the application microservices layer, and **SQL Server** for the data layer. 

This project implements **9 software design patterns** (Creational, Structural, and Behavioral) and features a stunning **Dark-Mode Glassmorphism UI** with a dynamic, role-based presentation.

---

## ⚡ AUTOMATED QUICK START (RECOMMENDED)

To make it as simple as possible to run and present the system, a Windows startup script **`run_all.bat`** is provided in the project root:

1. **Double-click [run_all.bat](file:///c:/Users/nhan/workplace/hsu/sa/final-project/run_all.bat)** in the root folder.
2. The script will automatically:
   * Setup & seed the database `BookStore` in SQL Server Express.
   * Build the C# solution.
   * Open 4 background terminals for the C# Microservices (Ports 5001-5004).
   * Open a background terminal for the React dev server (Port 3000).
   * Wait 5 seconds and **automatically open the application** in your default web browser at [http://localhost:3000](http://localhost:3000).

*(Note: Keep all automatically opened command prompt windows running during your testing session).*

---

## 🚀 Key Features

1. **Centralized Authentication (SSO):** A Single Sign-On system issuing stateless **JWT Bearer Tokens** from the C# `AuthService`. Secure password hashing via `BCrypt`.
2. **Dynamic Role-Based Interfaces:** Adaptive navigation bar and options suited for specific roles:
   * **Admin:** User Account CRUD management panel.
   * **Manager:** Business report analytics dashboard.
   * **Clerk:** Inventory stock adjustments, thresholds configuration, and low-stock alerts.
   * **Customer / Cashier:** Book catalogue search/find, composite shopping cart checkout, and orders timeline tracking.
3. **Interactive Order Lifecycle (State Pattern):** Live order tracking timeline (`Pending` -> `Paid` -> `Shipped` -> `Delivered` or `Cancelled`) with automated inventory lock/release mechanisms.
4. **Offline Mock Fallback:** Full client-side simulation capability using browser `localStorage` when backend microservices are offline.

---

## 📐 System Architecture

```
┌────────────────────────────────────────────┐
│         Presentation Layer                 │
│  React.js Web Frontend (Port 3000)         │
│  - Catalog · Cart · Checkout · Timeline    │
│  - Staff Admin Panel · Manager Dashboard   │
└────────────────┬───────────────────────────┘
                 │ REST API / JWT Authentication
┌────────────────▼───────────────────────────┐
│         Application Layer (Microservices)  │
│  C# ASP.NET Core Web APIs (.NET 8/10)      │
│  - AuthService (Port 5001)                 │
│  - OrderService (Port 5002)                │
│  - InventoryService (Port 5003)            │
│  - ReportService (Port 5004)               │
└────────────────┬───────────────────────────┘
                 │ ORM (EF Core Fluent API)
┌────────────────▼───────────────────────────┐
│         Data Layer                         │
│  SQL Server Express (Database: BookStore)  │
│  - 11 Entities Schema                      │
└────────────────────────────────────────────┘
```

---

## 🛠️ Implemented Design Patterns (9 Patterns)

To demonstrate advanced software architecture practices, the codebase integrates 9 design patterns across backend and frontend layers:

### 1. Creational Patterns (CP)
* **Singleton:** [DbConnectionManager.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/BookStore.Shared/Patterns/Singleton/DbConnectionManager.cs) (Backend) — Thread-safe single configuration point for the SQL Server connection string.
* **Factory Method:** [OrderItemFactory.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/OrderService/Patterns/Factory/OrderItemFactory.cs) (Backend) — Produces `NormalOrderItem` or `DiscountedOrderItem` objects based on customer tier (e.g., student discounts).
* **Builder:** [OrderBuilder.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/OrderService/Patterns/Builder/OrderBuilder.cs) (Backend) — Assembles customer info, shipping addresses, items, and computes totals step-by-step.

### 2. Structural Patterns (SP)
* **Adapter:** [PaymentGatewayAdapter.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/InventoryService/Patterns/Adapter/PaymentGatewayAdapter.cs) (Backend) — Adapts an external Stripe Payment Gateway mock to the internal `IPaymentService` interface.
* **Composite:** [ShoppingCart.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Composite/ShoppingCart.ts) (Frontend) — Represents shopping cart hierarchy using leaves (`CartItem`) and composites (`ShoppingCart`) implementing a shared `CartComponent`.
* **Facade:** [OrderServiceFacade.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Facade/OrderServiceFacade.ts) (Frontend) — Provides a simplified checkout method, encapsulating API calls to inventory checks, Stripe payment processing, and order creation.

### 3. Behavioral Patterns (BP)
* **State:** [OrderStateMachine.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/OrderService/Patterns/State/OrderStateMachine.cs) (Backend) — Governs order transition flows and automatically triggers database rollbacks (restores stock levels) if a checkout is cancelled.
* **Iterator:** [CartItemIterator.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Iterator/CartItemIterator.ts) (Frontend) — Iterates over composite cart structures cleanly.
* **Command:** [Command.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Command/Command.ts) (Frontend) — Encapsulates transaction requests (`CheckoutCommand`, `CancelOrderCommand`) ensuring atomic operations.

---

## 🚦 Quick Start Guide

### 1. Database Setup
Ensure SQL Server is running locally. Open a terminal in the project root and run:
```bash
# Initialize 11 tables schema
sqlcmd -S localhost\SQLEXPRESS -E -i database/schema.sql

# Seed initial categories, suppliers, books, stock levels, and staff users
sqlcmd -S localhost\SQLEXPRESS -E -i database/seed.sql
```

### 2. Run Backend Microservices
```bash
cd services

# Build the .NET solution
dotnet build BookStore.slnx

# Run services in separate terminals
dotnet run --project AuthService
dotnet run --project OrderService
dotnet run --project InventoryService
dotnet run --project ReportService
```

### 3. Run React Frontend
```bash
cd web
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 👤 Predefined Staff Logins

All accounts use the default password: **`password123`**

| Username | Role | UI Capabilities |
|----------|------|-----------------|
| `admin` | **Admin** | User Accounts CRUD panel |
| `manager` | **Manager** | Reports Dashboard (Sales charts, top sellers) |
| `clerk` | **Clerk** | Stock adjustments, thresholds configuration, low stock alerts |
| `cashier` | **Cashier** | Order workflow management, timeline transitions |

*Note: You can turn off all C# microservices and browse [http://localhost:3000](http://localhost:3000) directly to run the application in its standalone **Offline Mock Fallback Mode** (stores transactions in `localStorage` in-browser).*
