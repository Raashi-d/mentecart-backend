# MenteCart Backend

Service booking API built with Node.js, Express, and MongoDB.

## Tech Stack
- Node.js + Express
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs for password hashing

## Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)

## Setup & Run

1. Clone the repo
2. Install dependencies:
```bash
   npm install
```
3. Create `.env` file (see `.env.example`):
PORT=3000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/mentecart
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=24h
CART_EXPIRY_MINUTES=15
MAX_BOOKINGS_PER_DAY=3

4. Seed the database with sample services:
```bash
   npm run seed
```
5. Start the server:
```bash
   npm run dev
```

Server runs on `http://localhost:3000`

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /auth/signup | ❌ | Register new user |
| POST | /auth/login | ❌ | Login, get JWT token |
| GET | /auth/me | ✅ | Get current user |

### Services
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /services | ❌ | List services (filter/search/paginate) |
| GET | /services/:id | ❌ | Service detail + available slots |

### Cart
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /cart | ✅ | Get user cart |
| POST | /cart/items | ✅ | Add item to cart |
| PATCH | /cart/items/:id | ✅ | Update item slot |
| DELETE | /cart/items/:id | ✅ | Remove item |

### Bookings
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /bookings/checkout | ✅ | Convert cart to bookings |
| GET | /bookings | ✅ | List user bookings |
| GET | /bookings/:id | ✅ | Booking detail |
| POST | /bookings/:id/cancel | ✅ | Cancel booking |

## Architecture
src/
├── models/        → Mongoose schemas
├── services/      → Business logic
├── controllers/   → Request/Response handling
├── routes/        → URL mappings
├── middleware/    → JWT auth middleware
└── utils/         → Seed script

## Business Rules
- Cart items expire after 15 minutes (slot hold)
- Max 3 bookings per user per day (configurable)
- Overbooking prevented via atomic MongoDB findOneAndUpdate
- Status transitions are guarded (can't go cancelled → pending)
- Every status change logged with timestamp (audit log)
- Cancellation cutoff is 2 hours before the slot time

## Known Limitations
- PayHere payment gateway not implemented — using cash/pay_on_arrival flow
- No admin panel for managing services
- No refresh tokens — single JWT with 24h expiry
- User profile (phone, address) not collected at booking