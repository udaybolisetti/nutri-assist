# 🥗 Nutri-Assist — Full-Stack MERN Nutrition Assistant

A production-ready nutrition management platform with 3 role-based dashboards, personalized meal plans, real-time progress tracking, and a built-in food database.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)](https://mongodb.com/atlas)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## ✨ Features

### 3 Role-Based Dashboards
| Role | Features |
|---|---|
| **User** | Calorie tracking, water intake, meal plans, progress charts, BMR calculator, PDF reports |
| **Dietitian** | Client management, custom meal plan builder, progress review, analytics |
| **Admin** | Platform analytics, user management, dietitian approval, system logs |

### Core Functionality
- 🔐 JWT Authentication with refresh tokens
- 🍽️ Custom meal plan builder with 25+ food items
- 📊 Recharts visualizations (line, bar, pie)
- 📄 PDF & CSV export
- 🌙 Dark / Light mode
- 🔔 In-app notifications
- 📱 Fully responsive (mobile-first)
- 🔒 Security: Helmet, CORS, rate limiting, XSS protection, MongoDB sanitization

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### 1. Clone & Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

```bash
# Backend
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secrets
```

### 3. Seed Demo Data

```bash
cd server
npm run seed
```

This creates:
- 👤 **Admin**: `admin@nutri-assist.com` / `Admin@1234`
- 🥗 **Dietitian**: `priya@nutri-assist.com` / `Diet@1234`
- 🥗 **Dietitian**: `rahul@nutri-assist.com` / `Diet@1234`
- 👥 **User**: `arjun@example.com` / `User@1234`
- 👥 **User**: `sneha@example.com` / `User@1234`

### 4. Start Development

```bash
# Terminal 1 — Backend (port 5000)
cd server
npm run dev

# Terminal 2 — Frontend (port 5173)
cd client
npm run dev
```

Open: **http://localhost:5173**

---

## 📁 Project Structure

```
nutri-assist/
├── server/                    # Node.js + Express backend
│   ├── config/
│   │   ├── db.js             # MongoDB connection with retry
│   │   └── constants.js      # Food DB, roles, activity levels
│   ├── controllers/          # Business logic (MVC)
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── clientController.js
│   │   ├── mealPlanController.js
│   │   ├── progressController.js
│   │   ├── nutritionController.js
│   │   ├── analyticsController.js
│   │   └── notificationController.js
│   ├── middleware/
│   │   ├── auth.js           # JWT verify + role guard
│   │   ├── errorHandler.js   # Global error handler
│   │   ├── upload.js         # Multer file uploads
│   │   └── rateLimiter.js    # express-rate-limit
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Client.js
│   │   ├── MealPlan.js
│   │   ├── Progress.js
│   │   ├── Appointment.js
│   │   ├── Notification.js
│   │   └── SystemLog.js
│   ├── routes/               # Express routers
│   ├── utils/
│   │   ├── generateToken.js  # JWT access/refresh
│   │   ├── sendEmail.js      # Nodemailer + templates
│   │   ├── seed.js           # Demo data seeder
│   │   └── logger.js         # System log util
│   ├── app.js                # Express factory
│   └── server.js             # Entry point
│
└── client/                    # React + Vite frontend
    └── src/
        ├── components/        # Reusable components
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── DashboardCard.jsx
        │   ├── NotificationPanel.jsx
        │   └── ProtectedRoute.jsx
        ├── contexts/
        │   └── ThemeContext.jsx
        ├── hooks/
        │   └── useToast.jsx
        ├── layouts/
        │   ├── AppLayout.jsx
        │   └── AuthLayout.jsx
        ├── pages/
        │   ├── Landing.jsx
        │   ├── auth/          # Login, Register, Forgot/Reset Password
        │   ├── user/          # Dashboard, MealPlans, Nutrition, Progress, Reports
        │   ├── dietitian/     # Dashboard, Clients, MealPlans, ClientDetail
        │   ├── admin/         # Dashboard, Users, Dietitians, Logs
        │   ├── shared/        # Profile, Settings
        │   └── NotFound.jsx
        ├── services/          # Axios API calls
        ├── store/             # Redux Toolkit slices
        ├── styles/            # Global CSS
        ├── theme.js           # MUI theme (light/dark)
        └── utils/             # Constants
```

---

## 🔌 REST API

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh-token
POST   /api/auth/forgot-password
POST   /api/auth/reset-password/:token
GET    /api/auth/me
```

### Users (Admin)
```
GET    /api/users              (admin)
GET    /api/users/:id
PUT    /api/users/:id
DELETE /api/users/:id          (admin)
PUT    /api/users/:id/approve  (admin)
PUT    /api/users/:id/password
```

### Clients
```
GET    /api/clients            (dietitian, admin)
GET    /api/clients/me         (user)
GET    /api/clients/:id
PUT    /api/clients/me         (user)
PUT    /api/clients/:id        (dietitian, admin)
PUT    /api/clients/:id/assign (admin)
DELETE /api/clients/:id        (admin)
```

### Meal Plans
```
GET    /api/meal-plans
GET    /api/meal-plans/today   (user)
GET    /api/meal-plans/:id
POST   /api/meal-plans         (dietitian, admin)
PUT    /api/meal-plans/:id     (dietitian, admin)
DELETE /api/meal-plans/:id     (dietitian, admin)
```

### Progress
```
GET    /api/progress
GET    /api/progress/summary   (user)
POST   /api/progress           (user) — upserts today's entry
PUT    /api/progress/:id
DELETE /api/progress/:id
```

### Nutrition
```
GET    /api/nutrition/foods    ?search=&category=
POST   /api/nutrition/calculate
POST   /api/nutrition/bmr
```

### Analytics
```
GET    /api/analytics/admin     (admin)
GET    /api/analytics/dietitian (dietitian, admin)
GET    /api/analytics/logs      (admin)
```

### Notifications
```
GET    /api/notifications
PUT    /api/notifications/read
DELETE /api/notifications/:id
```

---

## 🔒 Security

- **Helmet** — HTTP security headers
- **CORS** — Allowed origins whitelist
- **express-rate-limit** — API (200/15min), Auth (20/hr), Password reset (5/hr)
- **express-mongo-sanitize** — NoSQL injection protection
- **bcryptjs** — Password hashing (salt rounds: 12)
- **JWT** — Access token (7d) + Refresh token (30d)

---

## 🚢 Deployment

### Backend → Render
1. Push `server/` to GitHub
2. Create Render Web Service
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables from `.env.example`

### Frontend → Vercel
1. Push `client/` to GitHub
2. Import to Vercel
3. Set `VITE_API_URL` to your Render backend URL

### Database → MongoDB Atlas
1. Create cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create database user and whitelist IPs
3. Copy connection string to `MONGO_URI`

---

## 🧪 Testing

```bash
# Backend tests
cd server
npm test

# Seed demo data
npm run seed
```

### Demo Accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@nutri-assist.com | Admin@1234 |
| Dietitian | priya@nutri-assist.com | Diet@1234 |
| User | arjun@example.com | User@1234 |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Material UI v5 |
| State | Redux Toolkit |
| Charts | Recharts |
| Forms | React Hook Form |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Email | Nodemailer |
| Security | Helmet, CORS, express-rate-limit |

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

Built with ❤️ by the Nutri-Assist team
