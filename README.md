# Pulseback — Feedback Collection Management System

A React + Vite frontend for the FSD-20 Feedback Collection Management System assignment.

## Features
- Login and user registration
- JWT token storage and automatic Authorization header
- Role-based USER and ADMIN route protection
- User feedback submission and personal feedback listing
- 15-minute edit-window indicator in the UI
- Admin-wide feedback listing with search and read-only interface
- Responsive layout

## Tech stack
React, Vite, React Router, Axios, Lucide React, CSS.

## Run locally
1. Install Node.js 18+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_API_URL` to your backend API base URL (for example `http://localhost:5000/api`).
5. Run `npm run dev`.
6. Build for production with `npm run build`.

## Expected backend API contract
This frontend uses the following default endpoints. Adjust `src/App.jsx` if your backend uses different routes or field names.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register USER |
| POST | `/auth/login` | Login USER or ADMIN |
| POST | `/feedback` | Submit feedback |
| GET | `/feedback/my` | Get logged-in user's feedback |
| PUT | `/feedback/:id` | Edit own feedback |
| GET | `/feedback` | ADMIN: get all feedback |

### Expected response shapes
Login/register should return:
```json
{
  "token": "JWT_TOKEN",
  "user": { "id": "user-id", "name": "User Name", "email": "user@example.com", "role": "USER" }
}
```
The token may also be returned as `accessToken`. Roles must be `USER` or `ADMIN`.

Feedback objects should include an `id` or `_id`, `subject`, `category`, `rating`, `message`, and `createdAt` (or `submittedAt`). Admin feedback may include `user.name` or `user.email`.

## Critical 15-minute rule
The UI calculates and displays the remaining edit time using the feedback creation timestamp. This is only a usability aid. **The backend must independently validate the submission timestamp and reject every update after 15 minutes**, regardless of what the browser sends. Never rely on frontend checks for authorization or the time restriction.

## Deployment (Vercel)
1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Add environment variable `VITE_API_URL` with your deployed backend API base URL.
5. Deploy. Add a Vercel rewrite for SPA routing if needed (see `vercel.json`).

## Backend connection checklist
- Enable CORS for your deployed frontend origin.
- Ensure the backend returns JSON and the response shape above (or update the frontend).
- Ensure `/feedback` GET is ADMIN-only and `/feedback/my` returns only the authenticated user's records.
- Enforce ownership and the 15-minute limit in the backend update endpoint.
- Never put JWT secrets or database credentials in frontend environment variables.
