# Laundry Order Management System

A mini AI-first system for a dry cleaning store to manage daily orders.

## Tech Stack
- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML/CSS/JS (no framework)
- **Storage**: In-memory (JavaScript array)

## Setup Instructions

### Prerequisites
- Node.js v14+ installed

### Steps
```bash
git clone https://github.com/t-an-droid/laundry-order-system
cd laundry-order-system
npm install
node server.js
```
Open http://localhost:3000 in your browser.

## Features Implemented

- ✅ Create Order (customer name, phone, garments, quantity, auto-calculated bill)
- ✅ Unique Order ID (UUID v4)
- ✅ Order Status Management (RECEIVED → PROCESSING → READY → DELIVERED)
- ✅ View all orders with live filtering by status and customer name/phone
- ✅ Update order status in one click
- ✅ Dashboard showing total orders, total revenue, orders per status
- ✅ Price configuration (edit PRICES object in server.js)
- ✅ Bill breakdown displayed before placing order

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /prices  | Get price list |
| POST   | /orders  | Create new order |
| GET    | /orders  | List orders (filter: ?status=, ?search=) |
| GET    | /orders/:id | Get single order |
| PATCH  | /orders/:id/status | Update order status |
| GET    | /dashboard | Get summary stats |

## AI Usage Report

**Tool used**: Claude (Anthropic)

### Prompts used
- "Build a complete Node.js + Express laundry order management system with in-memory storage, REST API, and a single-page HTML frontend"
- "Add price calculation, garment rows, status badges, and a dashboard"

### What AI got right
- Complete working REST API structure
- Frontend with dynamic garment rows and live bill calculation
- Status badge color coding
- Dashboard stat cards

### What I improved / fixed
- Verified all API endpoints connect correctly to the frontend
- Ensured garment row deletion doesn't allow empty garment list
- Added input sanitization (XSS escape) for customer names displayed in table

## Tradeoffs

- **In-memory storage**: Data resets on server restart. For production, swap `orders` array with a SQLite or MongoDB database.
- **No authentication**: Anyone can access the admin panel. Production would need login.
- **Single file frontend**: Easy to read and submit, but would be split into components in production.
