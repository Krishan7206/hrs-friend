# 🏢 HR's Friend — Employee Onboarding Management System

> **Production-grade MERN stack application for enterprise employee onboarding workflow management**

[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)](https://www.mongodb.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Installation Guide](#installation-guide)
- [Deployment Guide](#deployment-guide)
- [Future Enhancements](#future-enhancements)

---

## 🎯 Overview

HR's Friend is a full-stack MERN application that manages the complete employee onboarding lifecycle. It features a 7-stage onboarding pipeline with real-time status tracking, intelligent failure recovery with stage-level retry, role-based access control, and comprehensive analytics dashboards.

**Key differentiators:**
- **Smart Retry System**: Failed stages can be retried individually without re-running completed stages
- **Idempotent Onboarding**: Duplicate onboarding requests are prevented at both API and database levels
- **Complete Audit Trail**: Every action is logged with actor, timestamp, and before/after values
- **Role-Based Visibility**: Admin, HR Manager, Recruiter, and Employee roles with granular permissions

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with refresh token rotation
- 4 roles: Admin, HR Manager, Recruiter, Employee
- Password reset via secure tokens
- HttpOnly cookie + Bearer token support
- Auto-refresh on token expiry

### 👥 Employee Management
- Create, Read, Update, Soft-Delete employees
- Auto-generated Employee IDs (EMP00001, EMP00002...)
- Search by name, email, ID, designation
- Filter by department, status, employment type, joining date
- Paginated listing with sorting

### 🔄 7-Stage Onboarding Pipeline

| Stage | Name | Description |
|-------|------|-------------|
| 1 | Employee Record Created | Auto-completed on creation |
| 2 | Document Verification | HR verifies uploaded documents |
| 3 | Department Assignment | Formal department assignment |
| 4 | Equipment Allocation | Laptop, access cards, etc. |
| 5 | Training Assignment | Training programs assignment |
| 6 | Manager Approval | Final manager sign-off |
| 7 | Completed | Onboarding complete, employee activated |

### ♻️ Retry & Recovery System
- Mark any stage as FAILED with a mandatory failure reason
- **Retry ONLY the failed stage** — completed stages are never re-run
- Retry count tracked per stage for audit purposes
- Automatic status update from FAILED → IN_PROGRESS on retry

### 📊 Dashboard & Analytics
- KPI cards: Total Employees, Active/Completed/Failed Onboardings, Completion Rate, Avg. Days
- Monthly trend line chart
- Department distribution pie chart
- Onboarding status breakdown bar chart
- CSV report export

### 🔔 Notification System
- In-app notifications for all key events
- Unread count badge with 30s polling
- Per-notification and bulk mark-as-read
- Notification types: EMPLOYEE_CREATED, STAGE_COMPLETED, STAGE_FAILED, STAGE_RETRIED, ONBOARDING_COMPLETED

### 🛡️ Audit Trail
- Every action logged (CREATE, UPDATE, DELETE, STAGE_TRANSITION, RETRY, LOGIN, APPROVE)
- Previous and new values stored
- Changed field tracking
- Filterable by action type and entity

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                      │
│  Vite + Tailwind CSS + React Router + Recharts        │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP/REST (Axios)
┌──────────────────────▼──────────────────────────────┐
│                Express.js Backend                     │
│  Routes → Controllers → Services → Repositories      │
│  Middlewares: JWT, RBAC, Zod, Rate Limiter, Helmet   │
└──────────────────────┬──────────────────────────────┘
                       │ Mongoose ODM
┌──────────────────────▼──────────────────────────────┐
│                  MongoDB Atlas                        │
│  7 Collections: users, employees, onboardingRequests │
│  notifications, activityLogs, auditLogs              │
└─────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Design

### Collections

**users**
```json
{ firstName, lastName, email, password(hashed), role, department, isActive, refreshToken, passwordResetToken }
```

**employees**
```json
{ employeeId, firstName, lastName, email, phone, department, designation, employmentType, joiningDate, managerId, createdBy, status, documents, address, emergencyContact, salary, isDeleted }
```

**onboardingRequests**
```json
{
  employee, status, currentStage,
  stages: [{ stageNumber, stageName, status, startedAt, completedAt, failedAt, failureReason, retryCount, lastRetriedAt, performedBy, notes }],
  initiatedBy, startedAt, completedAt, totalRetries
}
```

**notifications**
```json
{ recipient, type, title, message, isRead, readAt, relatedEmployee, relatedOnboarding }
```

**auditLogs**
```json
{ performedBy, performedByName, performedByRole, action, entity, entityId, description, previousValues, newValues, changedFields, ipAddress }
```

---

## 📡 API Documentation

### Base URL: `http://localhost:5000/api/v1`

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Create account | Public |
| POST | `/auth/login` | Login | Public |
| POST | `/auth/logout` | Logout | 🔒 |
| GET | `/auth/me` | Get current user | 🔒 |
| POST | `/auth/forgot-password` | Request reset link | Public |
| POST | `/auth/reset-password` | Reset password | Public |
| PATCH | `/auth/profile` | Update profile | 🔒 |
| PATCH | `/auth/change-password` | Change password | 🔒 |

### Employees
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/employees` | List with pagination/filter | 🔒 |
| POST | `/employees` | Create employee | HR+ |
| GET | `/employees/:id` | Get employee | 🔒 |
| PATCH | `/employees/:id` | Update employee | HR+ |
| DELETE | `/employees/:id` | Soft-delete | Admin |
| GET | `/employees/stats` | Stats by dept/status | HR+ |

### Onboarding
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/onboarding` | List all onboardings | 🔒 |
| POST | `/onboarding/employee/:id` | Initiate onboarding | HR+ |
| GET | `/onboarding/:id` | Get onboarding detail | 🔒 |
| GET | `/onboarding/employee/:id` | Get by employee | 🔒 |
| PATCH | `/onboarding/:id/stage/:n/advance` | Complete a stage | HR+ |
| PATCH | `/onboarding/:id/stage/:n/fail` | Fail a stage | HR+ |
| PATCH | `/onboarding/:id/stage/:n/retry` | Retry FAILED stage only | HR+ |

### Analytics (Admin/HR Manager only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | KPI cards + chart data |
| GET | `/analytics/reports` | Paginated onboarding report |
| GET | `/analytics/audit-logs` | Audit log viewer |

---

## 🚀 Installation Guide

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- npm 9+

### 1. Clone and Setup

```bash
git clone <your-repo-url>
cd "HR'S Friend"
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in your **MongoDB Atlas connection string**:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/employee_onboarding
JWT_SECRET=your_strong_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
RESET_PASSWORD_SECRET=your_reset_secret_here
```

```bash
npm run dev
# Server runs at http://localhost:5000
```

### 3.5. Seed Demo Accounts (Optional)

To populate the demo accounts shown on the Login screen, run:

```bash
# Still inside the backend directory
npm run seed
```

This creates 4 demo users (Admin, HR Manager, Recruiter, Employee) — safe to run multiple times (idempotent).

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
# Frontend runs at http://localhost:5173
```

### 4. Running Tests

```bash
cd backend
npm test
# Runs with in-memory MongoDB (no Atlas required for tests)
```

---

## ☁️ Deployment Guide

### Frontend → Vercel

```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
# Set VITE_API_URL=https://your-backend.render.com/api/v1
```

### Backend → Render

1. Create a new **Web Service** on Render
2. Connect your GitHub repository
3. Set **Root Directory** to `backend`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node server.js`
6. Add Environment Variables from `.env.example`

### Database → MongoDB Atlas

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user
3. Whitelist IP `0.0.0.0/0` for Render
4. Copy the connection string to your `.env`

---

## 🔮 Future Enhancements

- [ ] **Email Notifications** — Send emails via Nodemailer on stage changes
- [ ] **Document Upload** — Cloudinary integration for document management
- [ ] **Calendar Integration** — Schedule onboarding tasks and meetings
- [ ] **Multi-language Support** — i18n for global teams
- [ ] **Mobile App** — React Native companion app
- [ ] **Webhook Support** — Trigger external workflows on stage completion
- [ ] **Advanced Analytics** — Predictive completion time with ML
- [ ] **Bulk Import** — CSV/Excel employee import
- [ ] **Approval Workflows** — Multi-level manager approval chains
- [ ] **SLA Monitoring** — Alert when stages exceed expected duration

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| UI | Custom design system, Recharts, Lucide Icons |
| Forms | React Hook Form + Zod |
| HTTP Client | Axios with interceptors |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose ODM |
| Auth | JWT (access + refresh tokens), Bcrypt |
| Validation | Zod |
| Logging | Winston + Daily Rotate File |
| Security | Helmet, CORS, Rate Limiting, Mongo Sanitize |
| Testing | Jest, Supertest, MongoDB Memory Server |

---

## 📜 License

MIT © 2024 HR's Friend
