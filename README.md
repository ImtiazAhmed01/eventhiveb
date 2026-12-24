# EventHive Backend API

A modular backend REST API for managing community events, ticket reservations with seat-count inventory, and role-based event organization. Built with Node.js, TypeScript, Express 5, PostgreSQL (`pg`), `bcrypt`, `jsonwebtoken`, and Zod.

## Live Deployment & Video

- **Live URL:** https://eventhive-back.vercel.app/
- **Interview Video:** https://drive.google.com/file/d/14hS3OToLkNqAd1yxlGjrAcldZqS4jjVl/view?usp=sharing

## Tech Stack

- Node.js (22.x / 24.x LTS)
- TypeScript (strict mode)
- Express 5
- PostgreSQL with native `pg` Pool (parameterized raw SQL)
- `bcrypt` for password hashing
- `jsonwebtoken` for JWT authentication
- Zod for request validation

## Project Structure

```text
├── README.md
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   ├── env.ts
    │   ├── init-db.ts
    │   └── schema.sql
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   ├── role.middleware.ts
    │   └── validate.middleware.ts
    ├── utils/
    │   ├── AppError.ts
    │   ├── asyncHandler.ts
    │   └── response.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.repository.ts
        │   ├── auth.routes.ts
        │   ├── auth.service.ts
        │   └── auth.validation.ts
        ├── event/
        │   ├── event.controller.ts
        │   ├── event.repository.ts
        │   ├── event.routes.ts
        │   ├── event.service.ts
        │   └── event.validation.ts
        └── booking/
            ├── booking.controller.ts
            ├── booking.repository.ts
            ├── booking.routes.ts
            ├── booking.service.ts
            └── booking.validation.ts
```

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file based on `.env.example` and configure your PostgreSQL connection string and JWT secret:
   ```env
   NODE_ENV=development
   PORT=5000
   DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
   DB_SSL=false
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRES_IN=7d
   BCRYPT_ROUNDS=10
   CLIENT_ORIGIN=*
   ```
   Set `DB_SSL=true` when connecting to hosted PostgreSQL providers that require SSL (such as NeonDB, Supabase, or Aiven).

3. Initialize the database tables:
   ```bash
   npm run init-db
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Build and run for production:
   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

## Authentication Header

Protected endpoints accept either header format:

- `Authorization: Bearer <JWT_TOKEN>`
- `Authorization: <JWT_TOKEN>`

The JWT payload contains `{ "id": <user id>, "role": "<role>" }`.

## API Endpoints

### Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`role` defaults to `attendee`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT token |

### Events

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/events` | Organizer only | Create a new event (`available_seats` initialized to `total_seats`) |
| `GET` | `/api/v1/events` | Public | List all events newest first; supports optional `?search=` query |
| `GET` | `/api/v1/events/:id` | Public | Get a single event with nested `organizer` details |
| `PATCH` | `/api/v1/events/:id` | Event owner | Update event fields and recalculate `available_seats` if `total_seats` changes |
| `DELETE` | `/api/v1/events/:id` | Event owner | Delete event if no confirmed bookings exist (cascades cancelled bookings) |

### Bookings

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets (organizers cannot book their own events) |
| `GET` | `/api/v1/bookings` | Authenticated | Get the current user's bookings newest first |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking owner | Cancel a confirmed booking before the event starts and restore seats |

### Health Check

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Basic server health check |

## Response Format

Success response:
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error response:
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "tickets_booked", "message": "Must be at least 1" }
  ]
}
```
