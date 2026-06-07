# StoreRater

A full-stack store rating platform where users can browse and rate stores, store owners track their performance, and admins manage the entire system.

---

## Tech Stack

| Layer    | Technology                              |
| -------- | --------------------------------------- |
| Frontend | React 18, TypeScript, Vite, React Router |
| Backend  | NestJS, TypeScript, TypeORM, Passport JWT |
| Database | PostgreSQL                              |

---

## Project Structure

```
├── backend/    # NestJS REST API
└── frontend/   # React + Vite SPA
```

---

## Roles

| Role                | Value         | Access                                      |
| ------------------- | ------------- | ------------------------------------------- |
| System Administrator | `admin`       | Full dashboard, manage users & stores       |
| Normal User          | `user`        | Browse stores, submit & update ratings      |
| Store Owner          | `store_owner` | View own store ratings and average score    |

---

## Prerequisites

- Node.js >= 18
- PostgreSQL running locally
- npm

---

## Setup

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE store_rating;
```

### 2. Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=store_rating
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
PORT=3000
```

Start the backend:

```bash
npm run start:dev
```

Backend runs on http://localhost:3000

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173

---

## Seed Data

To seed an initial admin user:

```bash
cd backend
npx ts-node src/seed.ts
```

Default admin credentials:

```
Email:    admin@example.com
Password: Admin@1234
```

---

## API Overview

| Method | Endpoint                  | Description              | Auth         |
| ------ | ------------------------- | ------------------------ | ------------ |
| POST   | /api/auth/login           | Login                    | Public       |
| POST   | /api/users/register       | Register new user        | Public       |
| GET    | /api/admin/dashboard      | Admin stats              | Admin        |
| GET    | /api/users                | List all users           | Admin        |
| POST   | /api/users                | Create user              | Admin        |
| GET    | /api/stores               | List stores              | User         |
| POST   | /api/stores               | Create store             | Admin        |
| POST   | /api/ratings              | Submit rating            | User         |
| GET    | /api/ratings/store/:id    | Ratings for a store      | Owner/Admin  |

---

## Build for Production

```bash
# Backend
cd backend
npm run build
npm run start:prod

# Frontend
cd frontend
npm run build
```
