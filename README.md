# 🚗 AutoVault — Car Dealership Inventory System

> A full-stack TDD Kata project built for the Incubyte placement assessment.
> Demonstrates Test-Driven Development, clean architecture, JWT authentication, and modern UI design.

![AutoVault Dashboard](./screenshots/dashboard.png)

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js · TypeScript · Express |
| **Database** | SQLite (via Prisma ORM) |
| **Auth** | JWT + bcrypt |
| **Testing** | Jest · Supertest |
| **Frontend** | React 19 · TypeScript · Vite |
| **Styling** | Vanilla CSS (glassmorphism dark theme) |

---

## 📋 Features

### User Features
- ✅ Register & login with JWT authentication
- ✅ View all vehicles in the inventory
- ✅ Search & filter by make, model, category, price range
- ✅ Purchase a vehicle (quantity decrements)
- ✅ Purchase button disabled when quantity = 0

### Admin Features
- ✅ Add new vehicles to inventory
- ✅ Edit existing vehicle details
- ✅ Delete vehicles from inventory
- ✅ Restock vehicles (increase quantity)

---

## 🛠️ Local Setup & Running

### Prerequisites
- Node.js v18+
- npm v9+

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd car-dealership
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Set up the database (SQLite, no extra server needed)
npx prisma migrate dev --name init

# Seed with sample data + default accounts
npx ts-node prisma/seed.ts

# Start the backend server (runs on http://localhost:5000)
npm run dev
```

#### Default Accounts (from seed)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@dealership.com | admin123 |
| User  | user@dealership.com  | user123  |

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server (runs on http://localhost:5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Running Tests

```bash
cd backend

# Run all tests
npm test

# Run tests with coverage report
npm run test:coverage
```

### Test Results
```
Test Suites: 2 passed, 2 total
Tests:       33 passed, 33 total
Coverage:    90.77% overall
```

### Coverage Breakdown
| File | Statements | Branches | Functions | Lines |
|------|-----------|----------|-----------|-------|
| auth.service.ts | 100% | 71.42% | 100% | 100% |
| vehicle.service.ts | 100% | 100% | 100% | 100% |
| auth.routes.ts | 100% | 100% | 100% | 100% |
| vehicle.routes.ts | 100% | 100% | 100% | 100% |
| **Overall** | **90.77%** | **84.44%** | **92%** | **90.5%** |

---

## 🔌 API Endpoints

### Authentication (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT token |

### Vehicles (Protected — requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/vehicles` | List all vehicles | Any |
| POST | `/api/vehicles` | Add new vehicle | Any |
| GET | `/api/vehicles/search` | Search/filter vehicles | Any |
| PUT | `/api/vehicles/:id` | Update vehicle details | Any |
| DELETE | `/api/vehicles/:id` | Delete a vehicle | Admin |
| POST | `/api/vehicles/:id/purchase` | Purchase (qty -1) | Any |
| POST | `/api/vehicles/:id/restock` | Restock (qty +N) | Admin |

---

## 📁 Project Structure

```
car-dealership/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   ├── seed.ts             # Seed data
│   │   └── migrations/         # DB migration history
│   ├── src/
│   │   ├── __tests__/          # Test suites (TDD)
│   │   │   ├── auth.test.ts
│   │   │   └── vehicle.test.ts
│   │   ├── config/
│   │   │   └── database.ts     # Prisma singleton
│   │   ├── controllers/        # HTTP layer
│   │   ├── middleware/         # Auth, validation
│   │   ├── routes/             # Route definitions
│   │   ├── services/           # Business logic
│   │   ├── app.ts              # Express app factory
│   │   └── server.ts           # HTTP server bootstrap
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/         # Reusable UI components
    │   ├── contexts/           # Auth context (global state)
    │   ├── pages/              # Route-level pages
    │   ├── services/           # API service layer
    │   └── types/              # TypeScript interfaces
    └── package.json
```

---

## 🤖 My AI Usage

> This section transparently documents how I used AI tools during this project, as required by Incubyte's AI Usage Policy.

### Tools Used
- **Antigravity (Google Deepmind AI)** — Used as the primary AI assistant throughout the project.
- **GitHub Copilot** — Used for inline autocomplete while writing tests.

### How I Used AI

1. **Brainstorming architecture** — I asked the AI to suggest a clean layered architecture (controller → service → repository) and evaluate trade-offs between different patterns.

2. **Generating boilerplate** — The AI generated initial boilerplate for Express app setup, Prisma schema, and the JWT middleware. I reviewed and modified the code to fit the project requirements.

3. **Writing test stubs** — The AI helped generate initial test stubs for the TDD Red phase. I then refined the test cases to cover edge cases (out-of-stock, invalid credentials, role-based access).

4. **Debugging TypeScript errors** — When SQLite-specific issues arose (no enum support, no `mode: 'insensitive'`), I used AI to quickly identify and fix the root cause.

5. **CSS design** — The AI generated the dark-theme glassmorphism CSS. I iterated on the color palette and animation details to match the premium look I envisioned.

### Reflection

AI significantly accelerated the project — particularly in areas like boilerplate setup and catching TypeScript nuances. However, the **TDD discipline** and **understanding of business logic** (e.g., purchase atomicity, admin-only enforcement) required my own judgment. AI worked best as a pair-programming partner that generates options I then evaluate and refine, rather than as an autonomous solution generator.

The key insight: **AI is a force multiplier, not a replacement for understanding.** Every generated line was reviewed, many were rewritten, and all design decisions were consciously made by me.

---

## 📸 Screenshots

> *Add screenshots of your running application here after deployment.*

- `screenshots/login.png` — Login page
- `screenshots/dashboard.png` — Vehicle inventory dashboard
- `screenshots/admin.png` — Admin add vehicle modal
- `screenshots/search.png` — Search/filter in action

---

## 🌐 Live Deployment (Optional)

> *Add your live deployment link here if deployed.*

Backend: `https://your-backend.railway.app`
Frontend: `https://your-frontend.vercel.app`

---

## 📄 License

MIT © 2024
