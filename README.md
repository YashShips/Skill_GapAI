# ResumeCoder — AI-Powered Interview Preparation Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-blue?style=for-the-badge)](https://skill-gap-ai-three.vercel.app/)

**Live Demo:** [https://skill-gap-ai-three.vercel.app/](https://skill-gap-ai-three.vercel.app/)

A full-stack web application that uses AI (Llama 3.3 70B via Groq) to analyze resumes against job descriptions, generate interview questions, identify skill gaps, create preparation roadmaps, and build improved resumes.


## Features

- **Resume Analysis**: Upload PDF resumes and get instant AI-powered insights
- **Match Score**: Honest 0-100% scoring with detailed breakdowns
- **Skill Gap Analysis**: Identified gaps with severity ratings and descriptions
- **Technical Q&A**: Personalized technical questions with difficulty levels and suggested answers
- **Behavioral Q&A**: STAR-method behavioral questions with intentions and responses
- **7-Day Prep Plan**: Day-by-day actionable roadmap with tasks and resources
- **Resume Builder**: AI-generated improved resume based on identified gaps
- **OAuth Authentication**: Login with Google or email/password
- **Dashboard**: View all past analyses and track progress

## Tech Stack

### Backend
- Node.js + Express 5
- MongoDB + Mongoose
- JWT Authentication + Passport Google OAuth
- Groq SDK (Llama 3.3 70B)
- Multer (file uploads)
- pdf-parse (PDF text extraction)

### Frontend
- React 19 + Vite
- React Router 7
- SCSS (Sass)
- Framer Motion (animations)
- React Dropzone (file upload)
- React Markdown (resume display)
- Lucide React (icons)

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Groq API key (free tier available at groq.com)
- Google OAuth credentials (for Google login)

### 1. Clone & Install

```bash
git clone <repository-url>
cd resumecoder
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
```

Edit `.env` with your credentials:
```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/resumecoder
JWT_SECRET=your_super_secret_key
GROQ_API_KEY=gsk_your_groq_api_key
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm run dev
```

### 4. Access the App

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Copy Client ID and Client Secret to your `.env`

## Groq API Setup

1. Sign up at [groq.com](https://groq.com)
2. Generate an API key from the dashboard
3. Add it to your `.env` file

## Project Structure

```
resumecoder/
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── passport.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── interviewController.js
│   │   ├── middlewares/
│   │   │   └── authMiddleware.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── InterviewReport.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── interviewRoutes.js
│   │   └── services/
│   │       └── aiService.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── index.scss
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Navbar.scss
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── InterviewContext.jsx
│   │   └── pages/
│   │       ├── Home.jsx / Home.scss
│   │       ├── Login.jsx / Register.jsx / Auth.scss
│   │       ├── AuthCallback.jsx
│   │       ├── Dashboard.jsx / Dashboard.scss
│   │       ├── Analyze.jsx / Analyze.scss
│   │       └── Report.jsx / Report.scss
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register with email/password
- `POST /api/auth/login` - Login with email/password
- `GET /api/auth/google` - Initiate Google OAuth
- `GET /api/auth/google/callback` - Google OAuth callback
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Interview Reports
- `POST /api/interview` - Generate new report (multipart: resume + jobDescription)
- `GET /api/interview` - List all user's reports
- `GET /api/interview/:id` - Get specific report
- `POST /api/interview/:id/resume` - Generate improved resume

## Security Features

- JWT stored in httpOnly cookies (XSS protection)
- `sameSite: strict` cookie setting (CSRF protection)
- bcrypt password hashing (10 salt rounds)
- CORS origin whitelist
- Input validation and sanitization
- File type and size validation

## License

MIT
