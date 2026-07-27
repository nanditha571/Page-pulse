# Page Pulse

A production-grade, full-stack website analysis platform built to inspect, measure, and audit webpage metadata and quality metrics in real time. Page Pulse delivers immediate, data-backed insights into HTTP status, response latency, DOM structure, SEO tags, image accessibility, and content size through a modern developer-focused dashboard and downloadable PDF reports.

Built as part of the Digital Heroes Training Task, Page Pulse demonstrates modern web architecture, clean separation of concerns, strict type-safe DOM parsing, comprehensive automated unit testing, and production deployment best practices.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [API Contract](#api-contract)
- [Architecture](#architecture)
- [Design Decisions](#design-decisions)
- [Testing](#testing)
- [Deployment](#deployment)
- [Future Improvements](#future-improvements)
- [Screenshots](#screenshots)
- [Live Demo](#live-demo)
- [Credits](#credits)

---

## Features

### Core Analysis Capabilities
- **HTTP Status Detection**: Identifies exact response status codes (2xx success, 3xx redirects, 4xx/5xx errors).
- **Response Time Measurement**: High-precision measurement of HTTP request latency in milliseconds (`ms`).
- **Page Title Extraction**: Extracts and sanitizes the primary `<title>` element from the HTML head.
- **Meta Description Extraction**: Reads search engine summary text from `<meta name="description">`.
- **H1 Count Analysis**: Counts heading hierarchy frequency (`<h1>`) to monitor document outline structure.
- **Missing Image Alt Audit**: Scans all `<img>` elements and reports images missing alt text attributes.
- **Word Count Estimation**: Cleans scripts/styles and calculates visible textual word count across the `<body>`.

### User Interface & Experience
- **SaaS-Quality Dashboard**: Designed using principles from Linear, Vercel, and Stripe with modern Inter typography, subtle micro-interactions, and visual hierarchy.
- **Dark / Light Theme System**: Complete theme engine with smooth CSS transitions, `localStorage` persistence, and automatic OS system preference detection (`prefers-color-scheme`).
- **Downloadable PDF Report**: Single-page client-side PDF document generation formatted like an official developer audit report.
- **Recent Analyses History**: Keeps up to 10 recent webpage analyses stored in `localStorage` with automatic website favicons, relative timestamps, and one-click re-analysis.
- **Loading Skeletons & Shimmer Effects**: Content-aware loading skeletons prevent layout shifts during analysis requests.
- **Resilient Error States**: Graceful error handling for DNS failures, non-HTML responses, request timeouts, and server errors with interactive retry support.

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.x | Component-based user interface framework |
| **Vite** | 7.x | Fast build tool and dev server |
| **Framer Motion** | 12.x | Physics-based animations and layout transitions |
| **jsPDF** | 2.5.x | Client-side vector PDF generation |
| **Vanilla CSS** | CSS3 | Custom design system using CSS custom properties and 8px grid |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 20.x+ | Server execution environment |
| **Express.js** | 5.x | RESTful API routing and HTTP server framework |
| **Axios** | 1.x | HTTP client for server-side HTML retrieval |
| **Cheerio** | 1.x | Server-side HTML parsing and DOM traversal |
| **CORS** | 2.x | Cross-Origin Resource Sharing policy manager |

### Testing & Tooling
| Tool | Purpose |
|---|---|
| **Jest** | Automated unit testing framework for HTML parser |
| **Concurrently** | Monorepo task runner for parallel frontend/backend execution |

### Deployment
| Layer | Host |
|---|---|
| **Frontend UI** | Vercel |
| **Backend API** | Render |

---

## Project Structure

```
page-pulse/
├── api/
│   └── index.js                 # Vercel serverless function entry point
├── backend/
│   ├── routes/
│   │   └── analyze.js           # POST /analyze API route definition
│   ├── tests/
│   │   └── parser.test.js       # Jest unit tests for HTML parser
│   ├── utils/
│   │   ├── analyzePage.js       # Axios HTTP fetcher & orchestration logic
│   │   └── errors.js            # Standardized API error handler & URL validator
│   ├── parser.js                # Isolated Cheerio HTML parsing module
│   ├── server.js                # Express app setup, CORS, and middleware
│   ├── package.json             # Backend dependencies and test scripts
│   └── .env.example             # Backend environment variable template
├── frontend/
│   ├── public/
│   │   ├── favicon.svg          # SVG brand icon and browser favicon
│   │   ├── manifest.json        # Progressive Web App manifest
│   │   └── robots.txt           # SEO indexing instructions
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnalyzeForm.jsx  # URL input search bar component
│   │   │   ├── ConfirmDialog.jsx# Modal dialog for history clearing
│   │   │   ├── DownloadReportButton.jsx # PDF download action button
│   │   │   ├── ErrorState.jsx   # Friendly error notification card
│   │   │   ├── Footer.jsx       # Minimalist page footer
│   │   │   ├── Header.jsx       # Glass-blur sticky navbar and theme toggle
│   │   │   ├── LoadingState.jsx # Skeleton shimmer loading grid
│   │   │   ├── RecentAnalyses.jsx # Interactive recent searches list
│   │   │   └── ResultsGrid.jsx  # Metrics dashboard card layout
│   │   ├── utils/
│   │   │   └── downloadReport.js# Vector PDF document generation engine
│   │   ├── App.jsx              # Application shell & state coordinator
│   │   ├── main.jsx             # React DOM root mounting point
│   │   └── styles.css           # Global design system & theme tokens
│   ├── index.html               # Production HTML template with SEO meta
│   ├── package.json             # Frontend dependencies and Vite scripts
│   └── vite.config.js           # Vite build & chunk-splitting configuration
├── vercel.json                  # Single-command Vercel deployment configuration
├── package.json                 # Monorepo root scripts
└── README.md                    # Project documentation
```

---

## Setup Instructions

### Prerequisites
- **Node.js** `v18.0.0` or higher
- **npm** `v9.0.0` or higher

### 1. Clone the Repository
```bash
git clone https://github.com/nanditha571/Page-pulse.git
cd Page-pulse
```

### 2. Install Dependencies
Install dependencies for the root monorepo, backend, and frontend:
```bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install

# Return to root directory
cd ..
```

### 3. Configure Environment Variables
Create `.env` files for both backend and frontend.

**Backend (`backend/.env`):**
```env
PORT=3001
FRONTEND_URL=http://localhost:5173
ANALYZE_TIMEOUT_MS=10000
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:3001
```

### 4. Run the Development Server
You can run both backend and frontend simultaneously from the root folder:
```bash
npm run dev
```

Alternatively, start them separately:
```bash
# Start backend only (Port 3001)
npm run dev:backend

# Start frontend only (Port 5173)
npm run dev:frontend
```

Open your browser and navigate to `http://localhost:5173`.

---

## Environment Variables

### Backend Configuration (`backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3001` | The HTTP port on which the Express server listens. |
| `FRONTEND_URL` | Yes | `http://localhost:5173` | Allowed origins for CORS headers (supports comma-separated URLs). |
| `ANALYZE_TIMEOUT_MS` | No | `10000` | Maximum timeout in milliseconds when fetching target URLs. |

### Frontend Configuration (`frontend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | Yes | `http://localhost:3001` | Base URL of the backend API used for fetching website analyses. |

---

## API Contract

### `POST /analyze`

Analyzes a target URL and returns DOM metadata and performance metrics.

#### Request Body
```json
{
  "url": "https://example.com"
}
```

#### Successful Response (`200 OK`)
```json
{
  "status": 200,
  "responseTime": 142,
  "title": "Example Domain",
  "metaDescription": "This domain is for use in illustrative examples in documents.",
  "h1Count": 1,
  "missingAltImages": 0,
  "wordCount": 38
}
```

#### Response Field Reference

| Field | Type | Description |
|---|---|---|
| `status` | `number` | The HTTP status code returned by the target URL (e.g., `200`, `301`, `404`). |
| `responseTime` | `number` | Total time in milliseconds taken to fetch the remote webpage. |
| `title` | `string` | Text content of the `<title>` tag in the document head. Defaults to `""`. |
| `metaDescription` | `string` | Content attribute of `<meta name="description">`. Defaults to `""`. |
| `h1Count` | `number` | Total number of `<h1>` heading elements present in the DOM. |
| `missingAltImages` | `number` | Total number of `<img>` tags missing a valid, non-empty `alt` attribute. |
| `wordCount` | `number` | Approximate visible text word count across the HTML body. |

#### Error Response (`400 Bad Request` / `415 Unsupported Media Type` / `502 Bad Gateway`)
```json
{
  "error": "Website unavailable",
  "message": "The domain name could not be resolved."
}
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       User Browser                          │
│     (React 19 + Vite + Framer Motion + Vanilla CSS)         │
└──────────────────────────────┬──────────────────────────────┘
                               │
                       POST /analyze { url }
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    Express.js Backend                       │
│      - CORS middleware validation                           │
│      - URL normalization & HTTP protocol validation         │
└──────────────────────────────┬──────────────────────────────┘
                               │
                       Axios GET (10s Timeout)
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                     Target Website                          │
│               Returns raw HTML response                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                        HTML String Data
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Cheerio HTML Parser                       │
│     - Removes <script>, <style>, <noscript> blocks           │
│     - Extracts <title>, <meta description>, <h1> count      │
│     - Scans <img> alt text attributes                       │
│     - Calculates <body> text word count                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                        JSON Metrics Data
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    React Analytics Dashboard                │
│     - Displays key status indicators                        │
│     - Saves search entry into LocalStorage History          │
│     - Renders downloadable PDF report via jsPDF             │
└─────────────────────────────────────────────────────────────┘
```

---

## Design Decisions

### Decision 1: Separated Frontend and Backend Architecture
**Context & Reasoning:**  
Rather than bundling server-side HTML fetching directly within a single monolithic framework, Page Pulse strictly separates the React user interface from the Express API service.

**Trade-offs & Advantages:**  
- *Security & CORS Isolation:* Web browsers block client-side `fetch` calls to arbitrary third-party websites due to Same-Origin Policy (SOP) and missing CORS headers. Passing request targets through a dedicated Node.js proxy backend resolves CORS limitations cleanly while allowing custom User-Agent headers and connection timeouts.
- *Decoupled Scaling:* The frontend can be served statically via global CDN edge networks (such as Vercel) with zero cold starts, while the backend Node.js microservice can be independently scaled or containerized based on analysis traffic volume.
- *Trade-off:* Requires managing CORS permissions and maintaining environment configuration across two separate deploy environments.

### Decision 2: Cheerio Server-Side DOM Parsing over Regular Expressions
**Context & Reasoning:**  
Extracting title, metadata, heading counts, and image attributes from raw HTML strings can technically be attempted with regex patterns. However, Page Pulse uses Cheerio to construct an in-memory HTML DOM tree.

**Trade-offs & Advantages:**  
- *DOM Correctness & Resiliency:* HTML is inherently non-deterministic and un-parseable by regular expressions. Cheerio accurately handles malformed markup, nested tags, unclosed attributes, HTML entities, and dynamic scripts without throwing syntax exceptions.
- *Node Cleanup:* Cheerio allows stripping `<script>`, `<style>`, and `<noscript>` elements from the tree before computing word count, ensuring inline CSS and JavaScript strings do not inflate text counts.
- *Trade-off:* Slightly higher memory allocation per request compared to trivial string regex searches, but guarantees 100% parsing reliability.

### Decision 3: LocalStorage for Recent Analyses instead of a Database
**Context & Reasoning:**  
Page Pulse stores up to 10 recent website analyses directly within client-side browser `localStorage` rather than requiring a traditional backend database (e.g., PostgreSQL or MongoDB).

**Trade-offs & Advantages:**  
- *Instant UX & Zero Latency:* User history loads synchronously without network latency, authentication overhead, or backend database roundtrips.
- *Privacy-First:* Analysis history remains local to the user's browser, eliminating data privacy and storage compliance liabilities.
- *Deduplication & Top-Sorting:* The client array automatically deduplicates repeating URLs and moves recent targets to the top.
- *Trade-off:* History is specific to the current browser and device, and does not sync across separate user sessions.

---

## Testing

The HTML parsing engine is thoroughly tested in isolation using **Jest**. The test suite validates DOM extraction logic without making external network calls or Axios requests, ensuring fast, deterministic execution.

```bash
# Run unit tests
cd backend && npm test
```

### Test Coverage Breakdown

- **Test 1 — Happy Path:** Validates complete DOM parsing from well-formed HTML. Ensures `<title>`, `<meta description>`, `<h1>` count, image alt detection, and visible word count are parsed accurately.
- **Test 2 — Missing Meta Description:** Ensures the parser handles missing `<meta name="description">` tags gracefully without throwing `TypeError` exceptions, returning an empty string default.
- **Test 3 — Missing Image Alt Attributes:** Tests precise counting of missing or empty `alt` properties across multiple `<img>` tags (e.g., distinguishing between valid alt text, missing alt attributes, and empty string alt attributes).
- **Edge Cases & Malformed HTML:** Tests empty string HTML inputs, multiple `<h1>` elements, and document fragments missing `<html>` or `<body>` wrappers.

---

## Deployment

Page Pulse is configured for automated continuous deployment across two specialized hosting platforms:

### Frontend — Vercel
- **Why Vercel:** Provides global CDN edge distribution, instant atomic deployments, zero cold-start latency for static React assets, and native support for Single Page Application (SPA) routing rewrites defined in `vercel.json`.

### Backend — Render
- **Why Render:** Native Node.js runtime support with automatic TLS/SSL certificates, health-check endpoint polling (`GET /health`), and configurable environment variable security.

---

## Future Improvements

- **SEO Health Score Engine:** Implement a weighted scoring system evaluating title length, meta description character count, and heading hierarchy.
- **Broken Link Scanner:** Automatically crawl and verify internal links for `404 Not Found` status.
- **Open Graph & Twitter Card Validator:** Inspect `og:image`, `og:title`, and `twitter:card` tags for social sharing readiness.
- **Lighthouse Performance Metrics:** Integrate Google PageSpeed Insights API to return Core Web Vitals (LCP, CLS, FID).
- **Server Redis Caching:** Cache external webpage fetch results in Redis for 15 minutes to reduce redundant HTTP requests to target servers.
- **Rate Limiting:** Implement IP-based rate limiting via `express-rate-limit` to prevent API abuse.

---

## Screenshots

*(Placeholders — Add your project screenshots here)*

### Homepage & Analyzer
`![Page Pulse Homepage](./screenshots/homepage.png)`

### Results Dashboard
`![Results Dashboard](./screenshots/results.png)`

### Recent Analyses & Dark Theme
`![Dark Mode & Recent History](./screenshots/recent-dark.png)`

### PDF Report Sample
`![Downloadable PDF Report](./screenshots/pdf-report.png)`

---

## Live Demo

- **Live Website**: [https://page-pulse.vercel.app](https://page-pulse.vercel.app) *(Replace with live Vercel URL)*
- **GitHub Repository**: [https://github.com/nanditha571/Page-pulse](https://github.com/nanditha571/Page-pulse)

---

## Credits

- **Built for**: Digital Heroes Training Task
- **Frontend Deployed on**: [Vercel](https://vercel.com)
- **Backend Deployed on**: [Render](https://render.com)
