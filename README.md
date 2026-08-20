# CareCompanion

CareCompanion is an AI-powered wellbeing and support platform designed to provide users with a safe, supportive, and accessible digital companion.

## Features

- AI-powered supportive conversation
- Immediate Help assistance
- User authentication and authorization
- Personal journal
- Wellbeing reports
- User connections
- Feedback system
- Admin dashboard
- Secure backend APIs
- Groq-powered AI responses
- Email/SMTP integration
- Rate limiting and security middleware

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Nodemailer
- Groq SDK

### AI
- Groq API
- Model: `openai/gpt-oss-20b`

### Security
- Helmet
- CORS
- Express Rate Limit
- JWT authentication
- Environment-based secrets

## Project Structure

```text
CareCompanion/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md