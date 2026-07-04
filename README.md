# Smart Attendance System

A full-stack college mini-project for managing student attendance with role-based access control (Admin, Faculty, Student).

## Features

- **Home Page** — Landing page with feature overview
- **Login & Registration** — JWT authentication with role selection
- **Dashboard** — Statistics, weekly trends, and charts
- **Student Management** — Full CRUD with search and filters
- **Faculty Management** — Full CRUD with department filters
- **Subject Management** — Assign subjects to faculty
- **Attendance Module** — Mark and view daily attendance (Present/Absent/Late)
- **Reports & Analytics** — Summary reports with charts (Recharts)
- **Role-Based Access** — Admin, Faculty, and Student permissions

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, React Router, Recharts |
| Backend  | Node.js, Express, MongoDB, Mongoose |
| Auth     | JWT + bcrypt                        |

## Project Structure

```
smart attendence/
├── backend/
│   ├── config/         # Database connection
│   ├── middleware/     # Auth & role guards
│   ├── models/         # User, Student, Faculty, Subject, Attendance
│   ├── routes/         # REST API endpoints
│   ├── server.js       # Entry point
│   └── seed.js         # Demo data seeder
└── frontend/
    └── src/
        ├── components/ # Layout, ProtectedRoute
        ├── context/    # AuthContext
        ├── pages/      # All UI pages
        └── services/   # Axios API client
```

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally (or MongoDB Atlas URI)

## Setup & Run

### Quick Start

```bash
npm run install:all
npm run seed
npm run dev
```

The root `npm run dev` command starts the backend on **http://localhost:5000** and the frontend on **http://localhost:3000**. The frontend sends `/api` requests through the Vite proxy to the backend.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # Edit MONGODB_URI if needed
npm run seed            # Load demo data
npm run dev             # Starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev             # Starts on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

## Demo Accounts (after seed)

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@college.edu      | admin123    |
| Faculty | faculty@college.edu    | faculty123  |
| Student | student@college.edu    | student123  |

## API Endpoints

| Method | Endpoint                              | Access          |
|--------|---------------------------------------|-----------------|
| POST   | `/api/auth/register`                  | Public          |
| POST   | `/api/auth/login`                     | Public          |
| GET    | `/api/auth/me`                        | Authenticated   |
| GET    | `/api/students`                       | Admin, Faculty  |
| POST   | `/api/students`                       | Admin           |
| GET    | `/api/faculty`                        | Admin, Faculty  |
| POST   | `/api/faculty`                        | Admin           |
| GET    | `/api/subjects`                       | All roles       |
| POST   | `/api/subjects`                       | Admin           |
| POST   | `/api/attendance/mark`              | Admin, Faculty  |
| GET    | `/api/attendance`                     | All roles       |
| GET    | `/api/reports/dashboard`              | All roles       |
| GET    | `/api/reports/summary`                | Admin, Faculty  |
| GET    | `/api/reports/analytics`              | Admin, Faculty  |

## Role Permissions

| Feature            | Admin | Faculty | Student |
|--------------------|-------|---------|---------|
| Dashboard          | ✅    | ✅      | ✅      |
| Manage Students    | ✅ CRUD | View  | ❌      |
| Manage Faculty     | ✅ CRUD | View  | ❌      |
| Manage Subjects    | ✅ CRUD | View  | View    |
| Mark Attendance    | ✅    | ✅      | ❌      |
| View Own Attendance| ✅    | ✅      | ✅      |
| Reports & Charts   | ✅    | ✅      | ❌      |

## Deployment

### Backend (Render / Railway)

1. Push code to GitHub
2. Create a new Web Service, set root directory to `backend`
3. Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `PORT`
4. Build command: `npm install`
5. Start command: `npm start`

### Frontend (Vercel / Netlify)

1. Set root directory to `frontend`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set env variable `VITE_API_URL` to your backend API URL, for example `https://your-backend.example.com/api`

### MongoDB

Use [MongoDB Atlas](https://www.mongodb.com/atlas) free tier for cloud deployment.

## License

MIT — Free for educational use.
