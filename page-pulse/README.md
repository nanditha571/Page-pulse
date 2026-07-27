# Page Pulse

Page Pulse is a full-stack webpage analysis tool built with React, Vite, Node.js, Express, Axios, and Cheerio. It checks response time, HTTP status, title, meta description, heading usage, missing image alt attributes, and approximate word count.

## Features

- React + Vite frontend with a responsive, modern UI
- Express backend with a single `POST /analyze` endpoint
- Axios-powered page fetch with timeout handling
- Cheerio HTML parsing
- CORS enabled for local development and deployment
- Render-friendly backend and Vercel-friendly frontend configuration

## Repository Structure

```text
page-pulse/
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── routes/
│   ├── utils/
│   └── .env.example
└── frontend/
    ├── src/
    ├── components/
    ├── App.jsx
    ├── package.json
    └── vite.config.js
```

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer

## Installation

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

## Environment Variables

### Backend

Create a `.env` file in `backend/` based on `.env.example`:

```env
PORT=3001
FRONTEND_URL=http://localhost:5173
ANALYZE_TIMEOUT_MS=10000
```

### Frontend

Create a `.env` file in `frontend/` based on `.env.example`:

```env
VITE_API_URL=http://localhost:3001
```

## Run Locally

### Start backend

```bash
cd backend
npm run dev
```

### Start frontend

```bash
cd frontend
npm run dev
```

The frontend runs on Vite's default port and calls the backend API directly.

## API

### `POST /analyze`

Request body:

```json
{
  "url": "https://example.com"
}
```

Response example:

```json
{
  "status": 200,
  "responseTime": 245,
  "title": "Example Domain",
  "metaDescription": "Example description",
  "h1Count": 1,
  "missingAltImages": 3,
  "wordCount": 582
}
```

## Error Handling

The backend handles:

- Invalid URL
- Timeout
- DNS failure
- Non-HTML page
- Website unavailable

All failures return JSON and the server does not crash on bad input.

## Deployment

### Render backend

1. Create a new Web Service in Render.
2. Set the root directory to `backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables:
   - `PORT`
   - `FRONTEND_URL` set to your Vercel URL
   - `ANALYZE_TIMEOUT_MS` if you want a custom timeout

### Vercel frontend

1. Import the repository into Vercel.
2. Set the root directory to `frontend`.
3. Framework preset: Vite.
4. Add environment variable:
   - `VITE_API_URL` set to your Render backend URL
5. Deploy.

## Screenshots

Place screenshots in the `screenshots/` folder and reference them here after deployment.

## Footer Requirement

The footer includes:

Built for Digital Heroes Training Task

The `Digital Heroes` text links to https://digitalheroesco.com.
