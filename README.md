# Online Quiz Maker (Quizzy)

A responsive MERN application for creating multiple-choice quizzes, taking quizzes one question at a time, and reviewing instant results.

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- VS Code (recommended)

## 1. Configure the backend
Open a terminal in the `server` folder:

```bash
npm install
```

Copy `.env.example` to `.env` and edit it:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_quiz_maker
JWT_SECRET=use_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

## 2. Start the frontend
Open a second terminal in the `client` folder:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## 3. Try the app
1. Register a new account.
2. Log in (registration logs you in automatically).
3. Select **Create quiz** and add a title and questions.
4. For each question, select the radio button beside the correct option.
5. Publish the quiz.
6. Open **Explore quizzes**, select your quiz, answer the questions, and submit.
7. Review your score and correct answers.

## API overview
- `POST /api/auth/register` — create account
- `POST /api/auth/login` — log in
- `GET /api/auth/me` — current user (auth required)
- `GET /api/quizzes` — list quizzes
- `POST /api/quizzes` — create quiz (auth required)
- `GET /api/quizzes/:id` — get quiz without answer key
- `POST /api/quizzes/:id/submit` — submit answers and get result (auth required)
- `GET /api/quizzes/user/my-attempts` — current user's attempts (auth required)

## Notes
- Quiz creation and result submission require a logged-in user.
- The correct answer key is not included in the quiz-taking API response; it is returned only after submission.
- This is a learning-project starter. Before public deployment, add rate limiting, stronger validation, security headers, email verification/password reset, tests, and production environment configuration.
