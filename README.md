# AI Expense Tracker

A full-stack expense tracking app that uses AI to parse natural language input.

Built by: Pramod Thakur  
Time to build: 1 hour Built with AI assistance

## 🎥 Demo

[Link to your screen recording]

## 🛠️ Tech Stack

- **Mobile:** React Native, Expo, TypeScript
- **Backend:** NestJS, TypeScript
- **Database:** SQLite (via TypeORM + `better-sqlite3`)
- **AI:** Groq API (`groq-sdk`)

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (for the mobile app, if you use the repo above)
- [Groq](https://console.groq.com) API key

### Backend

This repository **is** the backend. From the project root:

```bash
npm install
cp .env.example .env
# Edit .env: set GROQ_API_KEY, API_KEY, and optional GROQ_MODEL
npm run start:dev
```

The API listens on `http://localhost:3000` by default (see `PORT` in `.env`). API routes are prefixed with `api/v1` unless you change `API_PREFIX`. Send `x-api-key: <your API_KEY>` on requests that require authentication.

For a one-shot run without file watching:

```bash
npm start
```

Production-style run after build:

```bash
npm run build
npm run start:prod
```

### Mobile

If you keep the app in a `mobile` folder next to the API:

```bash
cd mobile
npm install
npm start
# Scan QR code with Expo Go app
```

> If your mobile app lives in a different folder or repository, adjust the `cd` path accordingly.

## 📁 Project Structure

- `src/main.ts` — Bootstrap, global middleware (helmet, compression), Swagger in non-production
- `src/app.module.ts` — Root Nest module
- `src/config/` — Environment-driven app and database config (Joi validation)
- `src/common/` — Shared filters, interceptors, DTOs
- `src/database/` — TypeORM data source, migrations
- `src/modules/ai/` — Groq client and natural-language expense parsing
- `src/modules/expenses/` — Expense CRUD API
- `test/` — E2E tests

## 🤖 AI Prompt Design

This system prompt is used for expense parsing (see `src/modules/ai/ai.service.ts`):

```
You are an expense parser. Extract expense information from natural language input.

RULES:
1. Extract the amount as a number (no currency symbols)
2. Default currency is INR unless explicitly mentioned (USD, EUR, etc.)
3. Categorize into EXACTLY one of these categories:
   - Food & Dining (restaurants, cafes, food delivery, groceries)
   - Transport (uber, ola, taxi, fuel, parking, metro)
   - Shopping (clothes, electronics, amazon, flipkart)
   - Entertainment (movies, netflix, spotify, games)
   - Bills & Utilities (electricity, water, internet, phone)
   - Health (medicine, doctor, gym, pharmacy)
   - Travel (flights, hotels, trips)
   - Other (anything that doesn't fit above)
4. Description should be a clean summary (not the raw input)
5. Merchant is the company/store name if mentioned, null otherwise

RESPOND ONLY WITH VALID JSON, no other text:
{
  "amount": <number>,
  "currency": "<string>",
  "category": "<string>",
  "description": "<string>",
  "merchant": "<string or null>"
}

If the input is invalid or you cannot extract an amount, respond:
{
  "error": "Could not parse expense. Please include an amount.",
  "amount": null
}
```
