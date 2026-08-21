# TaskFlow — Full Stack Task Management & Analytics

A full-stack mini project built for the assignment requirements.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT stored in an HttpOnly cookie
- Charts: Recharts
- Styling: Custom CSS
- Testing/API verification: Postman or browser

## Features

- User signup/login/logout
- JWT authentication with protected routes
- Password hashing with bcrypt
- Task CRUD
- Mark task as completed
- Status and priority
- Search by title
- Filter by status and priority
- Sort by due date and priority
- Server-side pagination
- Analytics dashboard
- Status and priority charts
- Completion percentage
- Loading, empty and error states
- Responsive UI
- Dark mode persisted in localStorage
- Centralized backend error handling
- MongoDB indexes
- User/task ownership protection
- README/API documentation
- Docker Compose for local MongoDB

## Prerequisites

Install:

- Node.js 20.19+ (Node 22 LTS is recommended)
- Docker Desktop (recommended for local MongoDB)
- Git

You can also use MongoDB Atlas instead of Docker.

## Project Structure

```text
taskflow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
└── README.md
```

## 1. Start MongoDB

From the project root:

```bash
docker compose up -d mongo
```

Check:

```bash
docker ps
```

MongoDB will be available at:

```text
mongodb://127.0.0.1:27017/taskflow
```

## 2. Backend setup

```bash
cd backend
npm install
```

Copy `.env`.

Windows PowerShell:

```powershell
Copy-Item .env
```

Start backend:

```bash
npm run dev
```

Backend:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

## 3. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env`:

```powershell
Copy-Item .env
```

Start frontend:

```bash
npm run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

## Environment variables

### Backend

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
```

## API Endpoints

### Auth

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| POST | `/api/auth/logout` | No |
| GET | `/api/auth/me` | Yes |

### Tasks

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/tasks` | Yes |
| GET | `/api/tasks` | Yes |
| GET | `/api/tasks/:id` | Yes |
| PUT | `/api/tasks/:id` | Yes |
| DELETE | `/api/tasks/:id` | Yes |
| PATCH | `/api/tasks/:id/status` | Yes |

### Analytics

| Method | Endpoint | Auth |
|---|---|---|
| GET | `/api/analytics` | Yes |

## Task list query parameters

Example:

```text
GET /api/tasks?page=1&limit=8&search=api&status=TODO&priority=HIGH&sortBy=dueDate&sortOrder=asc
```

Supported:

- `page`
- `limit`
- `search`
- `status`
- `priority`
- `sortBy=dueDate|priority|createdAt`
- `sortOrder=asc|desc`

## Design decisions

### Authentication

JWT is stored in an HttpOnly cookie so frontend JavaScript does not directly read the token.

### Ownership

Every task has a `userId`. Protected task queries always include the authenticated user's ID.

### Pagination

Pagination is performed in MongoDB using `skip()` and `limit()` rather than loading every task into React.

### Analytics

Analytics are calculated server-side so the dashboard can request a compact summary.

### Indexing

The Task schema contains indexes supporting user-specific task retrieval, filtering and sorting.

## Development commands

Backend:

```bash
npm run dev
npm start
```

Frontend:

```bash
npm run dev
npm run build
npm run preview
```

## Suggested Git workflow

```bash
git init
git add .
git commit -m "Initial TaskFlow project"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

## Assignment checklist

- [x] Authentication
- [x] JWT
- [x] Basic validation
- [x] Task CRUD
- [x] Status
- [x] Priority
- [x] Due date
- [x] Search
- [x] Filtering
- [x] Analytics
- [x] Stats cards
- [x] Basic charts
- [x] Loading/error states
- [x] Pagination
- [x] Sorting
- [x] Responsive design
- [x] Dark mode
- [x] Global error middleware
- [x] MongoDB indexes
- [x] README
