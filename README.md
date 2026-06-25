# Ziptrrip Todo App

A full-stack todo application built with **React** (frontend) and **Node.js + Express** (backend).

---

## Features

### Todo List Page (`/todos`)
- **View all todos** in a clean card-based list
- **Add new todos** with title, description, priority (High/Medium/Low), and due date
- **Edit any todo** inline via the Edit button
- **Delete todos** with a confirmation prompt
- **Toggle completion** via checkbox — completed todos are visually struck through
- **Search todos** in real-time by title
- **Filter todos** by: All / Active / Completed — with counts shown

### Todo Detail Page (`/todos/:id`)
- **Full detail view** for a single todo, accessed by clicking a todo or navigating to `/todos/<id>` with the todo's ID as the route param
- Shows title, description, priority badge, status, due date, created time, last updated time, and ID
- **Toggle completion** from this page
- **Delete** directly from this page
- Back button returns to the list

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6           |
| Backend   | Node.js, Express.js                 |
| Storage   | JSON file (`backend/data/todos.json`) |
| Styling   | Plain CSS                           |
| ID gen    | `uuid` v4                           |

---

## Project Structure

```
todo-app/
├── backend/
│   ├── server.js          # Express server with CRUD routes
│   ├── package.json
│   └── data/
│       └── todos.json     # Persisted todos (auto-created)
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js         # Router setup
│   │   ├── App.css        # Global styles
│   │   ├── index.js
│   │   └── pages/
│   │       ├── TodoList.js     # Main todos page
│   │       ├── TodoList.css
│   │       ├── TodoDetail.js   # Single todo detail page
│   │       └── TodoDetail.css
│   └── package.json
└── README.md
```

---

## API Reference

Base URL: `http://localhost:3001`

| Method | Endpoint       | Description          | Body fields                                      |
|--------|----------------|----------------------|--------------------------------------------------|
| GET    | `/todos`       | Get all todos        | —                                                |
| GET    | `/todos/:id`   | Get single todo      | —                                                |
| POST   | `/todos`       | Create new todo      | `title`*, `description`, `priority`, `dueDate`  |
| PUT    | `/todos/:id`   | Update a todo        | Any todo fields                                  |
| DELETE | `/todos/:id`   | Delete a todo        | —                                                |

### Todo Object Schema

```json
{
  "id": "uuid-v4-string",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "high | medium | low",
  "dueDate": "2026-06-30T00:00:00.000Z",
  "completed": false,
  "createdAt": "2026-06-25T10:00:00.000Z",
  "updatedAt": "2026-06-25T10:00:00.000Z"
}
```

---

## How to Run

### Prerequisites
- Node.js v18+ installed

### 1. Start the Backend

```bash
cd todo-app/backend
npm install
npm start
# Backend runs at http://localhost:3001
```

### 2. Start the Frontend

```bash
cd todo-app/frontend
npm install
npm start
# Frontend runs at http://localhost:3000
```

The frontend is proxied to the backend via the `"proxy": "http://localhost:3001"` field in `frontend/package.json`, so API calls work without CORS issues in development.

### 3. Open in Browser

Navigate to `http://localhost:3000` — you'll be redirected to `/todos` automatically.

---

## Assumptions & Notes

- Data is persisted in `backend/data/todos.json`. This file is auto-created on first run.
- The app is multi-page (not SPA): `TodoList` and `TodoDetail` are separate route-level components, each with their own data fetching.
- The detail page uses the route path parameter (`:id`) — so you can directly visit `/todos/<some-id>` and it loads that todo.
- No authentication is implemented (out of scope for this assignment).
