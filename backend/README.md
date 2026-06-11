# Community Skill Barter Platform - Backend

A Node.js/Express REST API with Socket.io for real-time video calling and chat.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env` and fill in your MongoDB Atlas connection string and JWT secret
3. Start dev server: `npm run dev`

## Environment Variables

```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/communityskill
JWT_SECRET=your_super_secret_key
PORT=5000
CLIENT_URL=http://localhost:5173
```

## API Endpoints

| Route | Description |
|---|---|
| POST /api/auth/register | Register a new user |
| POST /api/auth/login | Login |
| GET /api/auth/me | Get current user |
| GET /api/users/profile | Get own profile |
| PUT /api/users/profile | Update own profile |
| GET /api/users/matches | Get skill matches |
| POST /api/users/skills | Add a skill |
| DELETE /api/users/skills/:id | Remove a skill |
| GET /api/skills | List all skills |
| POST /api/skills | Create a skill |
| POST /api/exchange | Create exchange request |
| GET /api/exchange | Get sent/received requests |
| PUT /api/exchange/:id/accept | Accept request |
| PUT /api/exchange/:id/reject | Reject request |
| GET /api/sessions | List public sessions |
| POST /api/sessions | Create a session |
| POST /api/sessions/:id/join | Join a session |
| PUT /api/sessions/:id/start | Start a session |
| PUT /api/sessions/:id/end | End a session |
| POST /api/materials/upload | Upload file |
| GET /api/materials | List materials |
| GET /api/materials/:id/download | Download file |
| POST /api/feedback | Submit feedback |
| GET /api/feedback/mentor/:id | Get mentor feedback |
| GET /api/credits/history | Credit history |
| GET /api/leaderboard | Leaderboard |
| GET /api/admin/stats | Admin stats (admin only) |
| GET /api/admin/users | All users (admin only) |
| PUT /api/admin/skills/:id/verify | Verify a skill (admin only) |
