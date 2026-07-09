# Employee Management System (MERN)

A full-stack app to add, update, delete, and list employees.

- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB (via Mongoose)

---

## 1. Project structure

```
employee-mgmt/
├── backend/
│   ├── config/db.js        # MongoDB connection
│   ├── models/Employee.js  # Mongoose schema
│   ├── routes/employees.js # CRUD routes + validation
│   ├── seed.js              # sample data
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/     # Modal.jsx, Field.jsx, StatCard.jsx
    │   ├── lib/api.js       # axios client
    │   ├── App.jsx          # main page: list, add/edit, delete, search, pagination
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## 2. Prerequisites

- Node.js 18+
- A MongoDB database — local install OR a free MongoDB Atlas cluster
  (https://www.mongodb.com/cloud/atlas/register)

---

## 3. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set your `MONGO_URI`:
```
MONGO_URI="mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/employee_mgmt"
PORT=5000
CLIENT_ORIGIN="http://localhost:5173"
```

Seed sample data (optional):
```bash
npm run seed
```

Start the API:
```bash
npm run dev
```
Runs at **http://localhost:5000**. Check `GET /api/health` to confirm.

---

## 4. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

`.env` should point at your backend:
```
VITE_API_URL=http://localhost:5000/api
```

Start the dev server:
```bash
npm run dev
```
Opens at **http://localhost:5173**.

---

## 5. Features

- **Employee CRUD:** add, list, search (by name/department/role), edit, delete
- **Fields:** Name, Email, Phone, Department, Role, Salary, Status (Active/Inactive)
- **Validation:** email format, phone format, required fields, positive salary — enforced on both frontend (inline errors) and backend (`express-validator`, proper 400/404/409 responses)
- **Responsive UI:** works on mobile and desktop, clean table + modal-based forms
- **Pagination + search:** done server-side (MongoDB query with `skip`/`limit`)

---

## 6. API Endpoints

| Method | Endpoint | Body / Query | Description |
|---|---|---|---|
| GET | `/api/employees?search=&page=&limit=` | — | List employees, search by name/department/role, paginated |
| GET | `/api/employees/:id` | — | Get a single employee |
| POST | `/api/employees` | `{ name, email, phone, department, role, salary, status }` | Create employee |
| PUT | `/api/employees/:id` | same as POST | Update employee |
| DELETE | `/api/employees/:id` | — | Delete employee |

Error responses are consistent JSON, e.g.:
```json
{ "error": "An employee with this email already exists." }
{ "errors": [ { "path": "email", "msg": "A valid email is required." } ] }
```

---

## 7. Database Schema

### Employee
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique |
| phone | String | required |
| department | String | required |
| role | String | required |
| salary | Number | required, must be ≥ 0 |
| status | String | `ACTIVE` \| `INACTIVE`, default `ACTIVE` |
| createdAt / updatedAt | Date | auto (Mongoose timestamps) |

---

## 8. Deployment

- **Frontend:** deploy on Vercel or Netlify. Set root directory to `frontend`, add env var `VITE_API_URL` pointing to your live backend.
- **Backend:** deploy on Render, Railway, or Vercel (as a serverless function). Add all the env vars from `.env`. Use a MongoDB Atlas connection string (a local Mongo instance is not reachable from the cloud).
