# InfoTrack Solicitor Search

Automated extraction of solicitor contact details by location for the InfoTrack sales team. Built as a .NET Core Web API + React TypeScript SPA.

## Architecture

Clean layered architecture with full separation of concerns:

```
InfoTrack.API         — ASP.NET Core Web API, controllers, dependency injection
InfoTrack.Application — Services, DTOs, interfaces (business logic layer)
InfoTrack.Scraper     — HTTP client, HTML parsing with Regex (no third party libraries)
InfoTrack.Tests       — NUnit tests with mock HTTP handler
InfoTrack.Web         — React TypeScript SPA frontend
```

All dependencies flow through interfaces — `ISolicitorScraper` and `ISolicitorService` — registered via ASP.NET Core DI.

## Prerequisites

- .NET 10 SDK — https://dotnet.microsoft.com/download
- Node.js 18+ and npm

## Running the API

```bash
cd InfoTrack.API
dotnet run
```

API runs on **http://localhost:5051**

## Running the Frontend

```bash
cd InfoTrack.Web
npm install
npm run dev
```

Frontend runs on **http://localhost:5173**

Open http://localhost:5173 in your browser.

## Running the Tests

```bash
dotnet test
```

4 tests covering — successful scrape, empty HTML, 404 handling, and no results.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/solicitor/search?location=London` | Search one location |
| POST | `/api/solicitor/search/multiple` | Search multiple locations |

## Features

- Scrapes solicitor name, phone, address, website and review count
- No third party scraping libraries — HttpClient + System.Text.RegularExpressions only
- Adjustable locations list — add and remove locations in the UI
- Report summary — total solicitors per location, click to drill into detail
- CORS configured for local development
- Clean layered architecture with interfaces throughout

## Notes

No database required — results returned in real time from solicitors.com.
