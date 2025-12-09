# Pulse — Customizable React Dashboard

A modern, beautiful task management dashboard built with React and Express. Designed to be easily customizable for both UI and backend functionality.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)

## 🚀 Quick Start

### Install Dependencies

```bash
npm run install:all
```

### Run Development Servers

```bash
npm run dev
```

This starts both:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000

## 📁 Project Structure

```
├── frontend/                # React application
│   ├── src/
│   │   ├── App.jsx         # Main component
│   │   ├── App.css         # Component styles
│   │   ├── index.css       # Global styles & CSS variables
│   │   └── main.jsx        # React entry point
│   ├── index.html          # HTML template
│   └── vite.config.js      # Vite configuration
│
├── backend/                 # Express server
│   └── server.js           # API endpoints
│
└── package.json            # Root package (scripts)
```

## 🎨 Customizing the UI

### Colors & Theme

Edit CSS variables in `frontend/src/index.css`:

```css
:root {
  --bg-primary: #F7F4EF;        /* Main background */
  --accent-primary: #E85D3B;     /* Primary accent (orange) */
  --accent-secondary: #2D5A4A;   /* Secondary accent (green) */
  --accent-tertiary: #D4A853;    /* Tertiary accent (gold) */
}
```

### Typography

The app uses:
- **DM Serif Display** for headings
- **Instrument Sans** for body text

Change fonts in `index.html` (Google Fonts link) and update `--font-display` and `--font-body` variables.

### Components to Customize

| Component | File | What to Change |
|-----------|------|----------------|
| Sidebar | `App.jsx` + `App.css` | Navigation items, logo, user badge |
| Header | `App.jsx` + `App.css` | Greeting, date format, background gradient |
| Stats Cards | `App.jsx` + `App.css` | Card content, colors, layout |
| Task Items | `App.jsx` + `App.css` | Checkbox style, animations, hover effects |

## 🔧 Customizing the Backend

### API Endpoints

All endpoints are in `backend/server.js`:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/items` | Get all items |
| `GET` | `/api/items/:id` | Get single item |
| `POST` | `/api/items` | Create item |
| `PATCH` | `/api/items/:id/toggle` | Toggle completion |
| `PUT` | `/api/items/:id` | Update item |
| `DELETE` | `/api/items/:id` | Delete item |
| `GET` | `/api/stats` | Get statistics |

### Adding a Database

Replace the in-memory array with a database:

1. **SQLite** (simple file-based):
   ```bash
   cd backend && npm install better-sqlite3
   ```

2. **PostgreSQL** (production-ready):
   ```bash
   cd backend && npm install pg
   ```

3. **MongoDB** (document store):
   ```bash
   cd backend && npm install mongoose
   ```

### Adding New Endpoints

```javascript
// Example: Add a search endpoint
app.get('/api/items/search', (req, res) => {
  const { q } = req.query
  const results = items.filter(item => 
    item.text.toLowerCase().includes(q.toLowerCase())
  )
  res.json(results)
})
```

### Adding Authentication

```bash
cd backend && npm install jsonwebtoken bcrypt
```

Then add middleware:

```javascript
import jwt from 'jsonwebtoken'

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}

// Protect routes
app.get('/api/items', authMiddleware, (req, res) => { ... })
```

## 🛠️ Development Tips

### Frontend Hot Reload
Vite provides instant hot module replacement. Changes to React components appear immediately.

### Backend Auto-Restart
The backend uses Node's `--watch` flag. Changes to `server.js` trigger automatic restarts.

### Adding New Components

1. Create component file: `frontend/src/components/MyComponent.jsx`
2. Add styles in the same folder or `App.css`
3. Import and use in `App.jsx`

## 📝 License

MIT License - feel free to use this as a starting point for your projects!

