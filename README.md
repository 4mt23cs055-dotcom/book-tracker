# 📚 Book Tracker (MERN)

A full-stack reading tracker built with **MongoDB, Express, React and Node.js**.
Organise books into shelves, track page progress, rate what you finish, set a yearly reading goal, and find any book to read online.

## Features

- **Three shelves** – Want to read, Reading, Finished – with one-click moves (Start reading → Finish → Read again)
- **Page progress** with a slider; reaching the last page moves the book to Finished and asks for a rating
- **Star ratings, genres, notes and links** for every book
- **Dashboard** – books on shelf, reading now, pages read, average rating
- **Yearly reading goal** with a progress ring
- **Find a book to read online** – search Google Books, Open Library, Project Gutenberg or Google; every card has a *Read online* link
- **Search, genre filter, sorting**, grid/list view (press `/` to search)
- **Undo** for deletes and status changes, toast notifications
- **Validation on both client and server** – required fields, pages read ≤ total pages, valid links, no duplicate books, whitespace cleanup
- Responsive design with automatic dark mode

## Tech stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18, Vite, plain CSS |
| Backend  | Node.js, Express 5 |
| Database | MongoDB with Mongoose |

## Project structure

```
book-tracker/
├── backend/
│   ├── models/Book.js            # Mongoose schema + validation
│   ├── routes/books.js           # REST API routes
│   ├── middleware/errorHandler.js
│   ├── seed.js                   # Sample data
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/           # Header, Toolbar, BookCard, BookForm, ...
│   │   ├── App.jsx
│   │   ├── api.js                # fetch wrapper for the API
│   │   ├── constants.js
│   │   └── styles.css
│   ├── index.html
│   └── vite.config.js            # proxies /api to the backend
└── package.json                  # build/start scripts for deployment
```

## Getting started

**Prerequisites:** Node.js 18+ and MongoDB (local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # then set MONGO_URI
npm run seed                # optional: add sample books
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Open **http://localhost:5173**.

## API

Base URL: `/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/books` | List books. Optional query: `status`, `genre`, `q` |
| GET    | `/books/stats` | Totals, pages read, average rating |
| GET    | `/books/:id` | Get one book |
| POST   | `/books` | Add a book |
| PUT    | `/books/:id` | Update any field |
| DELETE | `/books/:id` | Delete a book |
| GET    | `/health` | Server and database status |

**Book fields:** `title`\*, `author`\*, `genre`, `status` (`want` \| `reading` \| `finished`), `pages`, `read`, `rating` (0–5), `link`, `notes`

Errors return JSON such as `{ "message": "Title is required" }` with status `400`, `404` or `409` (duplicate).

## Deployment (single service, e.g. Render)

- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Environment variables:** `MONGO_URI`, `CLIENT_URL` (your site URL)

The backend serves the built React app, so the frontend and API share one URL.
