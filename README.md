# 🏭 MRP System — Manufacturing Resource Planning Platform

A **full-stack Manufacturing Resource Planning (MRP)** system built as a test project to demonstrate backend–frontend integration, real-world data flows, and role-based access control for production environments.

This system helps manage **production schedules, inventory, procurement, and purchase orders** — built with a modern Node.js + React stack.

---

## 🚀 Tech Stack

**Frontend:**
- ⚛️ React (with Vite)
- 🎨 TailwindCSS
- 🌐 Axios for API calls

**Backend:**
- 🟩 Node.js + Express
- 🗄️ MongoDB + Mongoose
- 🔐 JWT Authentication + Role-based Authorization
- 🧾 Morgan & CORS for middleware and logging

---

## 🔑 Roles & Permissions

| Role | Description | Permissions |
|------|--------------|-------------|
| **ADMIN** | Full system access | Manage users, approve requests, create POs |
| **PRODUCTION_PLANNER** | Creates production & purchase requests | Create purchase requests |
| **PROCUREMENT_MANAGER** | Manages procurement process | Approve/reject requests, create/manage POs |

---

## 📦 Features

### 🧩 Core Modules
- **Authentication & Authorization** — Secure JWT-based login with role-based routes.  
- **Inventory Management** — Tracks stock levels, identifies low stock items.  
- **Production Scheduling** — Manage production runs and order statuses.  
- **Procurement Dashboard** — Centralized dashboard for:
  - Viewing and approving purchase requests
  - Creating and tracking purchase orders
  - Updating order delivery status

### 🧮 MRP Engine
Automatically generates **purchase requests** when inventory levels drop below threshold during MRP runs.

### 🖥️ Admin Dashboard
Provides summarized data:
- Production Summary (Completed, In Progress, Pending)
- Inventory Summary (Total Items, Low Stock)
- Pending Purchase Requests Overview

---

## 🗂️ Project Structure

git 