# Walkthrough — Aplikasi Absensi WFH Karyawan

## ✅ What Was Built

A complete **full-stack attendance management system** consisting of:

| Component | Technology | Port |
|-----------|-----------|------|
| **Backend API** | NestJS + TypeORM + MySQL | `localhost:3000` |
| **Employee App** | React + Vite + Ant Design | `localhost:5173` |
| **Admin App** | React + Vite + Ant Design | `localhost:5174` |
| **Logger Service** | NestJS Microservice + RabbitMQ | Internal |
| **Realtime** | Socket.IO | via Backend |

---

## 📸 Screenshots

### Employee App — Login
![Employee Login](C:/Users/Dzanity/.gemini/antigravity/brain/f89d1f7c-e9bd-4d00-b88b-7c83a10f1e12/employee_login.png)

### Employee App — Attendance (Clock In/Out)
![Employee Attendance](C:/Users/Dzanity/.gemini/antigravity/brain/f89d1f7c-e9bd-4d00-b88b-7c83a10f1e12/employee_attendance.png)

### Admin App — Login
![Admin Login](C:/Users/Dzanity/.gemini/antigravity/brain/f89d1f7c-e9bd-4d00-b88b-7c83a10f1e12/admin_login.png)

### Admin App — Employee Management
![Admin Employees](C:/Users/Dzanity/.gemini/antigravity/brain/f89d1f7c-e9bd-4d00-b88b-7c83a10f1e12/admin_employees.png)

---

## 🚀 How to Run

### Prerequisites
- Node.js v22+ (via Laragon)
- MySQL (via Laragon)
- RabbitMQ (for message queue logging)

### 1. Backend API
```bash
cd c:\laragon\www\absensi-karyawan
npm run start:dev
```
Runs on `http://localhost:3000` with Swagger at `/api/docs`

### 2. Database Seeding (first time only)
```bash
npx ts-node src/seed.ts
```

### 3. Frontend — Employee App
```bash
cd frontend-employee
npm run dev
```
Runs on `http://localhost:5173`

### 4. Frontend — Admin App
```bash
cd frontend-admin
npm run dev
```
Runs on `http://localhost:5174`

### 5. Logger Microservice (optional, requires RabbitMQ)
```bash
cd logger-service
npm install
npm run start:dev
```

---

## 🔑 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@dexa.co.id | admin123 |
| **Employee** | budi@dexa.co.id | employee123 |
| **Employee** | siti@dexa.co.id | employee123 |
| **Employee** | ahmad@dexa.co.id | employee123 |
| **Employee** | dewi@dexa.co.id | employee123 |
| **Employee** | riko@dexa.co.id | employee123 |

---

## 📁 Project Structure

```
c:\laragon\www\absensi-karyawan\
├── src/                          # NestJS Backend
│   ├── auth/                     # JWT authentication
│   ├── users/                    # User entity & service
│   ├── employees/                # Employee CRUD + photo upload
│   ├── attendance/               # Clock in/out & summary
│   ├── notification/             # Socket.IO gateway
│   ├── rabbitmq/                 # RabbitMQ producer
│   ├── seed.ts                   # Database seeder
│   ├── app.module.ts             # Root module
│   └── main.ts                   # Entry point
├── logger-service/               # RabbitMQ consumer microservice
├── frontend-employee/            # React employee app
│   ├── src/pages/                # Login, Profile, Attendance, Summary
│   ├── src/components/Layout/    # AppLayout with sidebar
│   └── src/contexts/             # AuthContext
├── frontend-admin/               # React admin app
│   ├── src/pages/                # Login, Employees, AttendanceMonitor
│   ├── src/components/Layout/    # AdminLayout with notification bell
│   └── src/contexts/             # AuthContext, NotificationContext
├── uploads/photos/               # Employee photo storage
└── .env                          # Environment configuration
```

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register (admin only) |
| GET | `/api/auth/profile` | Get current user |

### Employees
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | List all (admin) |
| GET | `/api/employees/me` | Own profile |
| POST | `/api/employees` | Create (admin) |
| PATCH | `/api/employees/:id` | Update (admin) |
| PATCH | `/api/employees/me/profile` | Update own profile |
| POST | `/api/employees/me/photo` | Upload photo |
| DELETE | `/api/employees/:id` | Delete (admin) |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance/clock-in` | Clock in |
| POST | `/api/attendance/clock-out` | Clock out |
| GET | `/api/attendance/today` | Today's status |
| GET | `/api/attendance/summary?from=&to=` | Summary with filter |
| GET | `/api/attendance/all?from=&to=` | All attendance (admin) |

---

## 🧪 What Was Tested

- ✅ Employee login flow (email + password → JWT)
- ✅ Employee profile page display
- ✅ Clock in functionality (ABSEN MASUK)
- ✅ Attendance page with live clock
- ✅ Admin login flow (role validation)
- ✅ Admin employee management table (5 employees shown)
- ✅ Notification bell in admin header
- ✅ RabbitMQ connection successful
- ✅ Socket.IO gateway initialized
- ✅ Swagger API docs at `/api/docs`
- ✅ Database seeding (admin + 5 employees)

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Frontend"
        A["React - Employee App<br/>:5173"]
        B["React - Admin App<br/>:5174"]
    end
    subgraph "Backend"
        C["NestJS API<br/>:3000"]
        D["Socket.IO Gateway"]
    end
    subgraph "Microservice"
        E["Logger Service<br/>RabbitMQ Consumer"]
    end
    subgraph "Data"
        F["MySQL: absensi_karyawan"]
        G["MySQL: absensi_log"]
        H["RabbitMQ Queue"]
    end

    A -->|REST API| C
    B -->|REST API| C
    B <-->|Socket.IO| D
    C --> F
    C -->|publish| H
    H -->|consume| E
    E --> G
```
