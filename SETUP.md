# Fraud Detection API

**Target companies:** Visa, BAE Systems, CGI, Taktile
**Stack:** Java 21, Spring Boot 3.2, H2 (in-memory DB), JUnit 5

## What It Does
Real-time payment fraud detection API that scores transactions against 7 configurable rules:
- High amount detection ($5K/$10K thresholds)
- Velocity checks (5+ tx/hour)
- Rapid succession (tx within 30 seconds)
- Geographic anomaly (impossible travel detection)
- High-risk merchant categories (gambling, crypto, wire transfer)
- High-risk country flagging
- Time anomaly (2-5 AM transactions)

Transactions are scored 0.0-1.0: ≥0.7 = BLOCKED, ≥0.4 = FLAGGED, else APPROVED.

## YOUR SETUP (one-time)

### 1. Install Java 21
```bash
brew install openjdk@21
```
Add to your shell profile:
```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
export PATH="$JAVA_HOME/bin:$PATH"
```

### 2. Install Maven
```bash
brew install maven
```

### 3. Run it
```bash
cd fraud-detection-api
mvn spring-boot:run
```

API will be at http://localhost:8080

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/transactions | Submit a transaction for fraud analysis |
| GET | /api/transactions | List all transactions |
| GET | /api/transactions/{id} | Get transaction by ID |
| GET | /api/transactions/card/{number} | Get card history |
| GET | /api/transactions/status/FLAGGED | Get flagged transactions |
| GET | /api/transactions/analytics?hours=24 | Dashboard analytics |
| POST | /api/simulator/generate/20 | Generate 20 random transactions |
| POST | /api/simulator/attack | Simulate a fraud attack |

## Quick Demo
```bash
# Generate 20 normal transactions
curl -X POST http://localhost:8080/api/simulator/generate/20

# Simulate a fraud attack
curl -X POST http://localhost:8080/api/simulator/attack

# Check analytics
curl http://localhost:8080/api/transactions/analytics

# See flagged transactions
curl http://localhost:8080/api/transactions/status/FLAGGED

# Submit a custom transaction
curl -X POST http://localhost:8080/api/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "cardNumber": "4111111111111111",
    "merchantName": "Shady Casino",
    "merchantCategory": "gambling",
    "amount": 9999.99,
    "currency": "USD",
    "country": "NG"
  }'
```

## H2 Console
Visit http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:mem:frauddb`
- Username: `sa`
- Password: (empty)

## Tests
```bash
mvn test
```
