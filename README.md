# Pastebin Lite

A simple, elegant pastebin application built with Next.js that allows users to create and share text snippets with optional expiry times and view limits.

## Features

- 📝 Create text pastes with shareable URLs
- ⏰ Optional time-to-live (TTL) expiration
- 👁️ Optional view count limits
- 🎨 Beautiful, modern UI with gradient design
- 🔒 Secure content rendering (XSS protection)
- ⚡ Fast, serverless architecture
- 🧪 Deterministic time testing support

## Live Demo

**Deployed URL:** [Your Vercel deployment URL here]

## Technology Stack

- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Persistence:** Vercel KV (Redis)
- **Deployment:** Vercel

## Persistence Layer

This application uses **Vercel KV** (Redis-based key-value store) for data persistence. This was chosen because:

1. **Serverless Compatible:** Works perfectly with Vercel's serverless functions
2. **Fast:** Redis provides excellent read/write performance
3. **TTL Support:** Native support for time-based expiration
4. **Scalable:** Handles concurrent requests reliably
5. **Easy Setup:** Integrates seamlessly with Vercel deployments

## Running Locally

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- A Vercel KV database (or Redis instance for local development)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd pastebin-lite
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory:

```env
# Vercel KV Configuration
KV_URL="your-kv-url"
KV_REST_API_URL="your-kv-rest-api-url"
KV_REST_API_TOKEN="your-kv-rest-api-token"
KV_REST_API_READ_ONLY_TOKEN="your-kv-rest-api-read-only-token"

# Optional: Enable test mode for deterministic time testing
# TEST_MODE=1
```

To get Vercel KV credentials:
- Go to your Vercel project dashboard
- Navigate to Storage → Create Database → KV
- Copy the environment variables to your `.env.local`

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## API Reference

### Health Check

**GET** `/api/healthz`

Returns the health status of the application and database connection.

**Response:**
```json
{
  "ok": true
}
```

### Create Paste

**POST** `/api/pastes`

Creates a new paste.

**Request Body:**
```json
{
  "content": "string (required, non-empty)",
  "ttl_seconds": 60,  // optional, integer >= 1
  "max_views": 5      // optional, integer >= 1
}
```

**Response (201):**
```json
{
  "id": "abc123",
  "url": "https://your-app.vercel.app/p/abc123"
}
```

**Error Response (400):**
```json
{
  "error": "Error message"
}
```

### Fetch Paste (API)

**GET** `/api/pastes/:id`

Fetches a paste by ID. **Each API fetch increments the view count.**

**Response (200):**
```json
{
  "content": "paste content",
  "remaining_views": 4,  // null if unlimited
  "expires_at": "2026-01-01T00:00:00.000Z"  // null if no TTL
}
```

**Error Response (404):**
```json
{
  "error": "Paste not found" // or "Paste expired" or "View limit exceeded"
}
```

### View Paste (HTML)

**GET** `/p/:id`

Displays the paste in a beautiful HTML page.

Returns HTTP 200 with HTML content if successful, or HTTP 404 if the paste is unavailable.

## Design Decisions

### 1. View Counting Strategy

- The `/p/:id` HTML route **does NOT** increment view count (preview doesn't consume views)
- Only the `/api/pastes/:id` API endpoint increments views
- This allows users to preview their paste without consuming views

### 2. Constraint Enforcement

- Constraints are checked on every fetch
- When a paste expires or hits its view limit, it's immediately deleted from the database
- This prevents serving stale data and saves storage

### 3. Test Mode Support

- The application supports deterministic time testing via the `x-test-now-ms` header
- When `TEST_MODE=1` environment variable is set, the header value overrides `Date.now()`
- This allows automated tests to verify TTL behavior reliably

### 4. Data Model

Pastes are stored as JSON strings in Redis with the following structure:
```typescript
{
  id: string;
  content: string;
  maxViews: number | null;
  currentViews: number;
  expiresAt: number | null; // milliseconds since epoch
  createdAt: number;
}
```

### 5. Security

- Content is rendered in `<pre>` tags to prevent script execution
- React's built-in XSS protection sanitizes all user input
- No raw HTML rendering

### 6. UI/UX Design

- Modern gradient design with glassmorphism effects
- Responsive layout for mobile and desktop
- Clear error messaging
- Copy-to-clipboard functionality for sharing
- Visual indicators for remaining views and expiry time

## Testing

The application is designed to pass automated tests including:

- ✅ Health check endpoint
- ✅ Paste creation and retrieval
- ✅ View limit enforcement
- ✅ TTL expiration (with deterministic time support)
- ✅ Combined constraints (whichever triggers first)
- ✅ Error handling for invalid inputs
- ✅ Proper HTTP status codes and JSON responses

## Deployment

### Deploy to Vercel

1. Push your code to GitHub

2. Import the project in Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

3. Add Vercel KV storage:
   - In your Vercel project, go to Storage
   - Create a new KV database
   - Connect it to your project

4. Deploy:
   - Vercel will automatically deploy your application
   - Environment variables from KV will be automatically configured

## Project Structure

```
pastebin-lite/
├── app/
│   ├── api/
│   │   ├── healthz/
│   │   │   └── route.ts          # Health check endpoint
│   │   └── pastes/
│   │       ├── route.ts           # POST /api/pastes
│   │       └── [id]/
│   │           └── route.ts       # GET /api/pastes/:id
│   ├── p/
│   │   └── [id]/
│   │       ├── page.tsx           # HTML paste viewer
│   │       └── not-found.tsx      # 404 page
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Home page
│   └── globals.css                # Global styles
├── lib/
│   ├── db.ts                      # Database operations
│   └── time.ts                    # Time utilities (test mode support)
├── public/                        # Static assets
├── .env.local                     # Local environment variables
├── next.config.ts                 # Next.js configuration
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript config
└── README.md                      # This file
```

## License

MIT

## Author

Built as a take-home assignment for technical evaluation.
