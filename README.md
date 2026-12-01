# SmartBuild-AI 🏗️

**AI-Powered Construction Project Management System**

SmartBuild-AI is a web-based construction project management application designed to simplify project operations. It helps users manage construction projects, workers, contractors, tasks, materials, expenses, and daily reports from one platform.

It also uses AI to provide useful insights for better project planning and decision-making.

## ✨ Features

- **User Authentication** – Secure signup and login using JWT.
- **Dashboard** – Overview of projects, tasks, expenses, workers, and materials.
- **Project Management** – Create and manage construction projects.
- **Contractor Management** – Maintain contractor details and contract information.
- **Worker Management** – Manage worker information and assignments.
- **Task Management** – Create, assign, and track tasks.
- **Material Management** – Track construction materials, quantities, and costs.
- **Expense Management** – Record and manage project expenses.
- **Document Management** – Upload and manage project documents.
- **Daily Reports** – Create and manage daily construction reports.
- **AI Insights** – AI-powered cost prediction, delay-risk detection, material forecasting, progress analysis, and daily report summarization.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- Bootstrap
- Recharts

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

**AI Integration**
- Google Gemini API

## 📁 Project Structure

```text
SmartBuild-AI/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SmartBuild-AI
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure your environment variables:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Use the exact MongoDB environment variable name defined in the backend database configuration.

Start the backend using the script defined in `backend/package.json`.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

## 🔐 Environment Variables

Sensitive credentials such as database connection strings, JWT secrets, and Gemini API keys must be stored in environment variables.

**Never upload your actual `.env` file to GitHub.**

## 🚀 Deployment

Planned deployment setup:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 👩‍💻 Author

**Shruti Sharma**

BCA Student | Full Stack Developer

