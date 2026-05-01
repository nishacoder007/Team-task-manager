# Team Task Manager

A production-ready full-stack web application for managing projects, assigning tasks, and tracking progress with role-based access control (Admin and Member).

## Features
- **Authentication**: JWT-based secure login & signup.
- **Role-Based Access Control (RBAC)**: Admin users can create projects/tasks, Members can view and update their assigned tasks.
- **Project Management**: Create, edit, and track projects.
- **Task Management**: Assign tasks to project members with priority and due dates.
- **Dashboard**: Real-time statistics, charts, and overdue task tracking.

## Tech Stack
- **Frontend**: React.js, Vite, Tailwind CSS, TanStack Query, React Router DOM, Axios, Lucide React
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs

## Local Setup Instructions

1. **Clone the repository** (if applicable) or navigate to the project directory.

2. **Backend Setup**:
   ```bash
   cd server
   npm install
   # Make sure MongoDB is running locally or provide a MONGO_URI in server/.env
   npm run dev
   ```

3. **Frontend Setup**:
   ```bash
   cd client
   npm install
   npm run dev
   ```

4. **Demo Credentials** (Created via seed script):
   - **Admin**: `admin@taskmanager.com` / `Admin@123`
   - **Member**: `member@taskmanager.com` / `Member@123`

## Railway Deployment Steps

### Backend
1. Connect your GitHub repository to Railway.
2. Select the `server` directory as the root folder for the backend service (if mono-repo) or deploy just the server folder.
3. Railway automatically detects `npm start` in `package.json`.
4. Add the following Environment Variables in Railway:
   - `MONGO_URI` (Your MongoDB Atlas connection string)
   - `JWT_SECRET` (A strong secret key)
   - `CLIENT_URL` (The deployed frontend URL for CORS)

### Frontend
1. Deploy the `client` directory on Railway as a Static site or Node app using `npm run build`.
2. Add the following Environment Variable:
   - `VITE_API_BASE_URL` (The Railway deployed backend URL, e.g., `https://your-backend-url.up.railway.app/api`)
3. Railway will run `npm run build` and serve the `dist` folder.

## Environment Variables (.env)

**server/.env**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskmanager
JWT_SECRET=supersecretjwtkey12345
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**client/.env**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## API Routes

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| POST   | `/api/auth/signup` | Register new user | No |
| POST   | `/api/auth/login` | Login user | No |
| GET    | `/api/auth/me` | Get current user | Yes |
| POST   | `/api/projects` | Create a project | Admin |
| GET    | `/api/projects` | Get projects | Yes |
| GET    | `/api/tasks` | Get tasks | Yes |
| PATCH  | `/api/tasks/:id/status`| Update task status| Assigned Member / Admin |
| GET    | `/api/dashboard/admin`| Get admin stats | Admin |
| GET    | `/api/dashboard/member`| Get member stats | Yes |
