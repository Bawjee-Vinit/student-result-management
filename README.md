# Student Result Management System
React, Node.js, Express, MongoDB

Features: admin login, add/edit/delete results, percentage and grade, search, marksheet PDF (Save as PDF).

Performance: indexes, pagination, debounced search, 30s cache, compression, lean queries, lazy loading.

## Run (Node 18+ and MongoDB required)
    cd server && npm install && cp .env.example .env
    npm run seed   # deletes old data, adds 10000 students
    npm start

In another terminal:

    cd client && npm install && npm run dev

Open http://localhost:5173 (admin / admin123). Performance check: `npm run bench` in server.
