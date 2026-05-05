# IAPD Explorer

A modern web application for researching investment advisers using the SEC's Investment Adviser Public Disclosure (IAPD) data. Surfaces the 15 most important data points for investor due diligence in a clean, accessible interface.

## Architecture

```
iapd-explorer/
├── backend/          # Node.js + Express API server
│   └── src/
│       ├── index.js          # Express app entry point
│       ├── routes/           # API route handlers
│       │   ├── firms.js      # Firm search & detail endpoints
│       │   └── individuals.js
│       ├── services/
│       │   └── secApi.js     # SEC IAPD API client with caching
│       └── utils/
│           └── dataPoints.js # 15 key data point definitions & extractors
│
├── frontend/         # React + Vite SPA
│   └── src/
│       ├── App.jsx           # Router setup
│       ├── components/       # Reusable UI components
│       │   ├── Header.jsx
│       │   ├── Footer.jsx
│       │   ├── SearchBar.jsx
│       │   └── DataPointCard.jsx
│       ├── pages/            # Route pages
│       │   ├── HomePage.jsx
│       │   ├── SearchResultsPage.jsx
│       │   ├── FirmDetailPage.jsx
│       │   └── AboutPage.jsx
│       ├── services/
│       │   └── api.js        # Frontend API client
│       └── hooks/
│           └── useSearch.js  # Search state hook
│
└── README.md
```

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The API server starts on `http://localhost:3001`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:5173` and proxies `/api` requests to the backend.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/firms/search?q=vanguard` | Search firms by name or CRD |
| GET | `/api/firms/:crd` | Get firm details with key data points |
| GET | `/api/firms/meta/data-points` | List all tracked data points |
| GET | `/api/individuals/search?q=smith` | Search individual advisers |
| GET | `/api/individuals/:crd` | Get individual adviser details |
| GET | `/api/health` | Health check |

## Key Data Points Tracked

The app identifies and presents these 15 data points from Form ADV filings:

1. **Registration Status**: Is the firm legally registered with the SEC?
2. **Firm Name & CRD**: Unique identifier for cross-referencing
3. **Assets Under Management**: Total and discretionary AUM
4. **Number of Client Accounts**: Capacity indicator
5. **Compensation Methods**: Fee-only vs. commission-based
6. **Disciplinary History**: Legal/regulatory disclosures (most critical)
7. **Years in Business**: Track record length
8. **Types of Clients**: Who they typically serve
9. **Advisory Services**: What they do
10. **Custody of Assets**: Who holds client money
11. **Number of Employees**: Firm size
12. **Performance-Based Fees**: Risk incentive structures
13. **Other Business Activities**: Potential conflicts
14. **Office Location**: Physical presence
15. **Firm Website**: Online transparency

Each data point includes a plain-language explanation of why it matters for due diligence.

## Tech Stack

- **Backend**: Node.js, Express, Axios, node-cache
- **Frontend**: React 18, React Router, Vite, Lucide icons
- **Data Source**: SEC IAPD (adviserinfo.sec.gov)

## Notes on the SEC API

The backend proxies requests to the SEC's internal IAPD API endpoints. These are public endpoints that power the adviserinfo.sec.gov website. The API returns JSON data from Form ADV filings. Data is updated daily between 5:00-7:30 AM EST.

The backend includes:
- Request caching (1 hour TTL) to minimize SEC API load
- Rate limiting (60 requests/minute)
- A respectful User-Agent header

## Adapting the SEC API

The SEC's internal API endpoints may change. If the current endpoints stop working, you have options:

1. **Check the live site**: Open adviserinfo.sec.gov, search for a firm, and inspect network requests in browser DevTools to find the current API URLs.
2. **Use bulk data**: Download CSV files from `adviserinfo.sec.gov/compilation` and load them into a database.
3. **Use a third-party API**: Services like sec-api.io provide structured access (paid).

## License

MIT, built as an educational project.
