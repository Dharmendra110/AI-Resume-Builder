# AI Resume Builder

A full-stack resume builder that combines a React + Vite frontend with an Express backend and Google Gemini AI integration. Users can build, preview, and generate ATS-optimized resume content using AI assistance.

## Features

- Resume builder UI with personal details, education, experience, projects, skills, and certifications
- Live resume preview with template selection
- AI-powered resume optimization and content enhancement
- Frontend built with React, Vite, Tailwind CSS, and modern UI components
- Backend REST API powered by Express

## Repository structure

- `client/` - React frontend
- `server/` - Express backend
- `server/config/` - Gemini AI configuration
- `server/routes/` - API route definitions
- `server/controllers/` - API request handling
- `server/services/` - Gemini AI integration services

## Prerequisites

- Node.js 18+ or compatible version
- npm
- Google Gemini API key

## Setup

1. Clone the repository

```bash
git clone https://github.com/Dharmendra110/AI-Resume-Builder.git
cd AI-Resume-Builder
```

2. Install dependencies

```bash
cd client
npm install
cd ../server
npm install
```

3. Configure environment variables

Create a `.env` file inside `server/` with:

```env
GEMINI_API_KEY=your_google_gemini_api_key
```

> Note: The backend currently depends on `GEMINI_API_KEY` for AI integration.

## Running the project

### Start the backend

```bash
cd server
npm run dev
```

The backend listens on port `8138` by default.

### Start the frontend

```bash
cd client
npm run dev
```

Open the local Vite URL shown in the terminal (usually `http://localhost:5173`).

## Scripts

### Frontend

- `npm run dev` - starts the Vite development server
- `npm run build` - builds the production bundle
- `npm run preview` - previews the production build
- `npm run lint` - runs ESLint

### Backend

- `npm start` - starts the Express server
- `npm run dev` - starts the Express server with watch mode

## Notes

- The backend uses `@google/generative-ai` for AI-powered resume analysis and optimization.
- Ensure the `GEMINI_API_KEY` is valid and has access to the appropriate Google generative AI APIs.

## License

This project is provided as-is.
