# Student Skill Tracking System

A full-stack MERN application for tracking student skills with role-based dashboards for **Students**, **Faculty**, and **Admin**.

## Tech Stack

- **MongoDB** - Database
- **Express** - Backend API
- **React** - Frontend
- **Node.js** - Runtime

## Features

### Student
- Register & login
- Add, update, and delete skills
- Set proficiency levels (Beginner, Intermediate, Advanced, Expert)
- Upload certifications (PDF/images)
- View faculty feedback
- Track progress over time

### Faculty
- View all students
- Examine individual student skill records
- Verify/approve or reject skills
- Add remarks and feedback
- Track class performance

### Admin
- Add/remove students and faculty
- Manage skill categories
- Activate/deactivate users
- View system stats and reports

## Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)

### Installation

1. Clone and install dependencies:
```bash
npm run install-all
```

2. Create `.env` from example:
```bash
copy .env.example .env
```

3. Configure `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student-skill-tracking
JWT_SECRET=your-secret-key
```

4. Seed admin user and categories:
```bash
npm run seed
```

5. Start development:
```bash
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000

### Default Admin Login
- **Email:** admin@skilltrack.edu
- **Password:** admin123

## Project Structure

```
tracking/
├── client/          # React frontend
│   └── src/
│       ├── context/   # Auth context
│       ├── pages/     # Login, Student, Faculty, Admin dashboards
│       └── ...
├── server/          # Express backend
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── scripts/     # Seed script
└── uploads/         # Certification files
```

## API Endpoints

- `POST /api/auth/register` - Register (student/faculty)
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user
- `GET/POST /api/skills` - Student skills
- `POST /api/skills/certifications` - Upload certification
- `GET /api/feedback/my` - Student feedback
- `GET /api/faculty/students` - Faculty: list students
- `PATCH /api/faculty/skills/:id/verify` - Faculty: verify skill
- `POST /api/faculty/students/:id/feedback` - Faculty: add feedback
- `GET/POST /api/admin/users` - Admin: user management
- `GET/POST /api/admin/categories` - Admin: categories
