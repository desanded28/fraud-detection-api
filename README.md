# Fraud Detection API

REST API that scores transactions in real-time against a set of fraud detection rules. Comes with a React dashboard for monitoring flagged transactions.

## Fraud rules

The API checks each transaction against 7 rules:

- **Velocity check** — too many transactions in a short window
- **Impossible travel** — transaction locations that don't make sense given timestamps
- **Merchant risk** — known high-risk merchant categories
- **Amount anomaly** — transactions that deviate from the user's typical spending
- **Card-not-present** — higher risk for online transactions above certain thresholds
- **Country mismatch** — transaction country vs card issuing country
- **Time-of-day** — unusual transaction times for the user's pattern

Each rule returns a score. If the combined score exceeds a threshold the transaction gets flagged.

## Stack

- **Backend:** Java 21, Spring Boot 3.2, H2 (in-memory DB for dev)
- **Frontend:** React, TypeScript, Recharts
- **Testing:** JUnit 5

## Running it

```bash
# backend (needs Java 21)
./mvnw spring-boot:run

# frontend
cd frontend && npm install && npm run dev
```

API runs on `http://localhost:8080`, frontend on `http://localhost:5173`.

The `/api/transactions/simulate` endpoint generates random transactions for testing.

## Why Java

I built this specifically to learn Spring Boot. Most of my projects use Python or TypeScript, so I wanted to get comfortable with a statically typed backend framework. The type safety was actually really nice for defining the fraud rule interfaces.
