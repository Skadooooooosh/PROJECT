# FFCS Swap & Review — VIT Chennai

A smart slot-swap matching platform and faculty review system for VIT students.
Built with **React + Vite** (frontend) and **Node.js + Express** (backend).

---

## Project Structure

```
project-root/
├── vit-exchange/          ← React frontend (Vite)
│   ├── src/
│   │   ├── api.js                  ← All fetch() calls (proxy-aware)
│   │   ├── App.jsx                 ← Two-column layout, tab routing
│   │   ├── App.css                 ← All styles
│   │   └── components/
│   │       ├── ExchangeForm.jsx    ← POST /requests
│   │       ├── MatchPanel.jsx      ← GET /matches — right column
│   │       ├── FacultyCombobox.jsx ← Searchable faculty dropdown
│   │       └── Reviews.jsx         ← GET/POST /reviews
│   └── vite.config.js              ← Dev proxy: /api → :4000
│
└── vit-backend/           ← Express backend
    ├── server.js           ← All API routes
    ├── db.json             ← Flat-file database (auto-created)
    └── package.json
```

---

## How to Run

You need **two terminals** open simultaneously.

### Terminal 1 — Backend

```bash
cd vit-backend
npm install
npm start
# Server runs on http://localhost:4000
```

### Terminal 2 — Frontend

```bash
cd vit-exchange
npm install
npm run dev
# App runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

> The Vite dev server automatically proxies `/api/*` requests to the
> Express backend on port 4000. No CORS configuration needed.

---

## API Reference

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/requests` | Submit a swap request |
| `GET` | `/requests` | All requests, newest first |
| `GET` | `/matches?id=<id>` | Mutual matches for a request |
| `DELETE` | `/requests/:id` | Remove a request |
| `POST` | `/reviews` | Submit a faculty review |
| `GET` | `/reviews` | All reviews, newest first |
| `DELETE` | `/reviews/:id` | Remove a review |

---

## Matching Logic

A **mutual match** requires all three:
1. Same subject (case-insensitive)
2. `A.haveSlot === B.wantSlot`
3. `A.wantSlot === B.haveSlot`

**🎯 Perfect Match** = all of the above + faculty preferences also match both ways → gold card  
**✅ Slot Match** = slots match, faculty differs → teal card

---

## Features

- Two-column layout: form on left, live matches on right
- Auto-polls for new matches every 15 seconds
- Connect button reveals contact info
- Faculty reviews backed by the server (not localStorage)
- Expand/collapse review lists per faculty
- Searchable faculty combobox (500+ VIT faculty pre-loaded)
- All data persisted in `vit-backend/db.json`
