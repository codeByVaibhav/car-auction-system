# Car Auction System API

Node.js + Express.js implementation of a simple car auction platform with JWT auth, using a lightweight JSON file datastore (no external database required).

## Features

- JWT token generation with static Admin/Admin credentials
- Create an auction for a car (use existing car by ID or create one inline)
- Start an auction (status transition)
- Place bids by dealers (create dealer on the fly if needed)
- Get current highest bid and the dealer who placed it
- Input validation and consistent error handling
- Ready-to-run tests with Jest + Supertest

## Quick start

1. Install dependencies

```powershell
npm install
```

2. Configure environment (optional)

Copy `.env.example` to `.env` and adjust values if needed:

```powershell
Copy-Item .env.example .env
```

Key variables:
- PORT: Port to run the server (default 3000)
- JWT_SECRET: Secret for signing tokens
- DATABASE_FILE: Path to the JSON datastore (default .data/data.json)

3. Run the server in dev mode

```powershell
npm run dev
```

Server will start at http://localhost:3000

4. Run tests

```powershell
npm test
```

## API Overview

Base URL: `/api/v1/auction`

All endpoints except token require a Bearer token in `Authorization` header.
Obtain a token via the token endpoint using static credentials:

```
username: Admin
password: Admin
```

### 1) POST /api/v1/auction/token
Generate a JWT token with static credentials.

Request body:
```json
{ "username": "Admin", "password": "Admin" }
```

Response:
```json
{ "success": true, "token": "<jwt>" }
```

### 2) POST /api/v1/auction/createAuction
Create a new auction. Provide either an existing `carId` or the car details.

Headers: `Authorization: Bearer <token>`

Body (option A - inline car):
```json
{
	"car": { "make": "Toyota", "model": "Corolla", "year": 2020 },
	"startingPrice": 1000,
	"startTime": 1730265600000,
	"endTime": 1730269200000
}
```

Body (option B - existing car):
```json
{
	"carId": 1,
	"startingPrice": 1000,
	"startTime": 1730265600000,
	"endTime": 1730269200000
}
```

Response 201:
```json
{ "success": true, "auction": { "id": 1, "status": "CREATED", "carId": 1, "startingPrice": 1000, "startTime": 1730265600000, "endTime": 1730269200000 } }
```

### 3) PATCH /api/v1/auction/status/{auctionId}
Start an auction. Fails if already ended or before `startTime`.

Headers: `Authorization: Bearer <token>`

Response:
```json
{ "success": true, "auction": { "id": 1, "status": "STARTED", ... } }
```

### 4) POST /api/v1/auction/placeBids
Place a bid on a started auction. Bid must be greater than the current highest bid (or starting price if no bids).

Headers: `Authorization: Bearer <token>`

Body (provide existing dealerId or dealer details):
```json
{
	"auctionId": 1,
	"dealer": { "name": "Dealer One", "email": "dealer1@example.com" },
	"bidAmount": 2200
}
```

Response 201:
```json
{ "success": true, "bid": { "id": 1, "auctionId": 1, "dealerId": 1, "bidAmount": 2200, "previousBid": 2100, "createdAt": 1730265700000 } }
```

### 5) GET /api/v1/auction/{auctionId}/winner-bid
Get the current highest bid for an auction and the dealer who placed it.

Headers: `Authorization: Bearer <token>`

Response:
```json
{
	"success": true,
	"auctionId": 1,
	"highestBid": { "id": 2, "amount": 2200, "previousBid": 2100, "createdAt": 1730265700000 },
	"dealer": { "id": 2, "name": "Dealer Two", "email": "dealer2@example.com" }
}
```

If there are no bids yet:
```json
{ "success": true, "auctionId": 1, "highestBid": null, "dealer": null }
```

## Data model (JSON datastore)

The application uses a JSON file as its datastore (path in `DATABASE_FILE`). It maintains four collections with auto-increment IDs:

- car: { id, make, model, year }
- dealer: { id, name, email }
- auction: { id, carId, startingPrice, startTime, endTime, status }
- bid: { id, auctionId, dealerId, bidAmount, previousBid, createdAt }

Relationships are enforced by the service layer when creating auctions or placing bids.

## Development notes

- Error shape: `{ success: false, message, details? }`
- Validation: express-validator on routes; 400 returned on invalid input
- Auth: JWT in `Authorization: Bearer <token>` header. Token expires in 1 hour.

## Scripts

- `npm run dev` – start with nodemon
- `npm start` – start server
- `npm test` – run tests

