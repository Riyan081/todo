# Kairo — Personal Todo App

Kairo is a full-stack todo application where each user gets their own private workspace to create, organize, and track tasks.

## Key Features

- **User Accounts:** Register, log in, log out, edit profile details (name, phone, bio, avatar URL), and change password.
- **Task Management:** Create, view, edit, mark complete/incomplete, and delete tasks.
- **Priorities & Due Dates:** Assign `low`, `medium`, or `high` priority and optional date/time deadlines.
- **Overview & Filters:** Filter tasks by `All`, `Pending`, `Completed`, `Overdue`, `Upcoming`, and priority, plus live stats counts.
- **Search, Sort & Layout:** Search by title or description, sort by due date, priority, or created time, and switch between list and grid views.

## Tech Stack

- **Frontend:** React.js, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, Zod, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cookie-parser`
- **Database:** MongoDB with Mongoose

## Project Structure

```text
Todo/
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB connection
│   │   ├── controllers/   # Auth, user, and task handlers
│   │   ├── lib/           # Zod validation schemas
│   │   ├── middlewares/   # JWT cookie auth middleware
│   │   ├── models/        # Mongoose User and Task models
│   │   ├── routes/        # Express API routes
│   │   └── app.ts         # Express app & server entry
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/    # Sidebar, TaskCard, TaskComposer, TaskInspector, BrandMark
    │   ├── context/       # AuthContext & useAuth hook
    │   ├── pages/         # LandingPage, AuthPage, DashboardPage, ProfilePage
    │   ├── services/      # Axios API functions
    │   ├── types/         # TypeScript interfaces
    │   ├── utils/         # Date & user formatting helpers
    │   └── App.tsx        # Routes and auth guards
    ├── vite.config.ts     # Vite setup + /api proxy to backend
    └── package.json
```

## How User Accounts & Private Tasks Work

- Passwords are hashed with `bcrypt` before saving to MongoDB, and password fields are removed from API responses.

- On login or registration, the backend sets an `httpOnly` cookie (`token`) signed with `JWT_SECRET_KEY`.

- Every `/api/tasks` and `/api/users` route runs through `userAuth` middleware ([auth.ts](backend/src/middlewares/auth.ts)), which verifies the token and attaches the logged-in user to `req.user`.

- When creating a task, the owner is always set from `req.user._id` on the server.

- Every task query (list, stats, view by ID, update, toggle, delete) filters by both `_id` and `user: req.user._id`, so users can never view, edit, complete, or delete another user's tasks.
- There is no admin role, task sharing, or assigning tasks to other users.

## Environment Variables

Create `backend/.env` using `backend/.env.example`:

| Variable | Description | Example |
| --- | --- | --- |
| `JWT_SECRET_KEY` | Secret key used to sign JWT cookies | `your_jwt_secret_here` |
| `PORT` | Port for the Express server | `5000` |
| `CLIENT_URL` | Frontend origin allowed by CORS | `http://localhost:5173` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/Todo` |



## Setup & Run Locally

### Prerequisites
- Node.js (v20.12+ or v24+)
- MongoDB Atlas cluster or local MongoDB instance

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Todo
```

### 2. Start the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env` with your MongoDB URI and JWT secret, then run:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

### 3. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Screenshots

Application screenshots are uploaded here:
[Google Drive Screenshots Folder](https://drive.google.com/drive/folders/1kNUm-EVIPfS4IvCW6TWd7eoMgIw14a5-?usp=sharing)
--https://drive.google.com/drive/folders/1kNUm-EVIPfS4IvCW6TWd7eoMgIw14a5-?usp=sharing
