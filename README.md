# Online Quiz Maker (Quizzy)

A full-stack web application for creating multiple-choice quizzes, attempting them one question at a time, and reviewing scores with answer explanations.

## Features
- User registration and login with JWT authentication
- Create quizzes with multiple-choice questions
- Validate question text, options and correct-answer indexes
- Explore published quizzes without exposing the answer key
- Submit answers and receive an automatically calculated score
- Review selected answers and correct answers after submission
- View your previous quiz attempts

## Tech stack
- Frontend: React 18, Vite, React Router, Axios, Lucide
- Backend: Node.js, Express 4
- Database: MongoDB with Mongoose
- Authentication: JWT and bcryptjs

## Requirements
- Node.js 18 or newer
- npm
- MongoDB Community Server or MongoDB Atlas

## Setup

### 1. Backend
```bash
cd server
npm install
```
Create your local environment file:
```bash
# Windows PowerShell
Copy-Item .env.example .env
# macOS/Linux
cp .env.example .env
```
Edit `.env` and set a unique JWT secret and your MongoDB URI. Start the API:
```bash
npm run dev
```
Health check: `http://localhost:5000/api/health`.

### 2. Frontend
In a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## How to use
1. Register an account and sign in.
2. Choose **Create Quiz** and enter a title and questions.
3. Add at least two options per question and mark the correct option.
4. Publish the quiz.
5. Open **Explore Quizzes**, choose a quiz and submit your answers.
6. Review your score and answer breakdown.
7. Open your attempts to review previous results.

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/quizzes` | List quizzes |
| POST | `/api/quizzes` | Create a quiz |
| GET | `/api/quizzes/:id` | Get quiz without answer key |
| POST | `/api/quizzes/:id/submit` | Submit answers and receive result |
| GET | `/api/quizzes/user/my-attempts` | Current user's attempts |

Protected endpoints require a bearer token in the `Authorization` header.

## Security and deployment notes
- The quiz-taking endpoint does not expose correct answers before submission.
- Keep `.env` private and use a strong JWT secret.
- Configure CORS for the deployed frontend origin.
- Add rate limiting, security headers, automated tests and monitoring before public deployment.
- Use HTTPS and a managed MongoDB deployment in production.

## Repository structure
```text
client/   React + Vite frontend
server/   Express API, Mongoose models and routes
```

## License
No license has been added yet. Contact the repository owner before reusing this project.
