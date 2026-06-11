# ⚡ SkillBarter Platform

![SkillBarter Platform Banner](https://via.placeholder.com/1000x300/0f1420/00d4aa?text=SkillBarter+Platform)

**SkillBarter** is a premium, full-stack peer-to-peer ecosystem designed to revolutionize how people learn. Instead of monetary transactions, users exchange their technical, creative, and professional skills in real-time. Learn anything, anywhere, for free by trading your own talents!

---

## 🌐 Live Demo

* **Frontend:** https://community-skill-barter.vercel.app
* **Backend:** https://community-skill-barter.onrender.com

---

## ✨ Features

### Premium Matchmaking & Exploration

* **Skill Exchange Engine:** Sophisticated matchmaking connecting users with verified experts based on compatibility.
* **Explore Skills:** Scroll through a dynamic marketplace of talents waiting to be exchanged.

### Real-Time Collaboration

* **Live Video Sessions:** Built-in WebRTC/Socket.io capability for seamless, face-to-face HD skill exchanges.
* **Instant Chat:** Real-time messaging tailored to facilitate seamless learning.
* **Document & Resource Sharing:** Upload, manage, and share educational materials instantly.

### Gamification & Growth

* **Interactive Quizzes:** Test your newly acquired knowledge.
* **Verification Center:** Earn the "Verified Expert" badge by confirming your authority.
* **Elite Leaderboard:** Rank up globally based on successful exchanges and community contributions.

### Centralized Operational Command

* **Admin Dashboard:** A highly secure, dedicated command center tailored for system administrators to manage telemetry, resource moderation, skill approvals, and network health.

---

## 🛠️ Technology Stack

SkillBarter is built using the robust **MERN** stack, supercharged with modern tooling.

### Frontend

* React.js
* Vite
* React Router
* Bootstrap
* Lucide React

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas
* Mongoose

### Real-Time Communication

* Socket.IO

### Styling

* Custom CSS
* Dark/Light Mode Support

---

## 🚀 Local Development Setup

### Prerequisites

Make sure you have:

* Node.js installed
* MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/Hemalatha1001/community-skill-barter.git
cd community-skill-barter
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at:

```text
http://localhost:5173
```

---

## 🌐 Deployment Architecture

### Backend Deployment

* Render

### Frontend Deployment

* Vercel

For production deployment, configure the following environment variable on Vercel:

```env
VITE_API_BASE_URL=https://community-skill-barter.onrender.com
```

---

## 📂 Project Structure

```text
community-skill-barter/
├── frontend/
├── backend/
├── README.md
└── .gitignore
```

---

## 🛡️ License

Distributed under the MIT License. See the LICENSE file for more information.

---

## 👩‍💻 Author

**Hemalatha Avuragonda**

* GitHub: https://github.com/Hemalatha1001
* Project: https://community-skill-barter.vercel.app

---

⭐ If you like this project, don't forget to star the repository!
