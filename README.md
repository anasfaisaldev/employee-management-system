# Employee Management System

A small full-stack employee directory built for the Junior Full Stack Developer practical assessment. The frontend uses React and Vite, the API uses Node.js and Express, and employee records are stored in MongoDB.

## Features

- Responsive employee dashboard with total, active and inactive counts
- Create, edit and delete employee records
- Search by employee name and filter by department
- Client-side form feedback and server-side validation
- Unique email addresses
- Loading, empty and error states
- Confirmation before deleting a record
- Clear separation between frontend and backend
- **JWT login** (protected API and dashboard) with **Admin / Employee roles**
- Only an **Admin** can delete employee records

## Project structure

```text
employee-management-system/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/employeeController.js, authController.js
│   │   ├── middleware/auth.js, errorHandler.js
│   │   ├── models/Employee.js, User.js
│   │   ├── routes/employeeRoutes.js, authRoutes.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/EmployeeModal.jsx
    │   ├── pages/Dashboard.jsx, Login.jsx
    │   ├── services/api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    ├── .env.example
    ├── index.html
    └── package.json
```

## Requirements

- Node.js 18 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Run the backend

Open a terminal:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection string:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/employee_management
CLIENT_URL=http://localhost:5173
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=1d
```

Create the demo users (run once):

```bash
npm run seed
```

Start the API:

```bash
npm run dev
```

The API health check is available at `http://localhost:5000/api/health`.

## Run the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Authentication and roles (optional section)

Employee routes require a JWT. After `npm run seed`, sign in with:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| Employee | `employee@example.com` | `Employee@123` |

| Action | Admin | Employee |
|---|---|---|
| View, search, filter employees | Yes | Yes |
| Add / edit employees | Yes | Yes |
| Delete employees | Yes | No (403) |
| Create login users (`POST /api/auth/register`) | Yes | No (403) |

How it works: `POST /api/auth/login` checks the bcrypt-hashed password and returns a signed JWT. The frontend stores it and sends `Authorization: Bearer <token>` with every request. The `protect` middleware verifies the token; `authorize('Admin')` guards the delete route. Missing or invalid tokens return `401`; a wrong role returns `403`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API status |
| POST | `/api/auth/login` | Log in, returns JWT and user |
| GET | `/api/auth/me` | Current user (needs token) |
| POST | `/api/auth/register` | Create a user (Admin only) |
| GET | `/api/employees` | (login) List employees; accepts `search` and `department` query parameters |
| POST | `/api/employees` | (login) Create an employee |
| PUT | `/api/employees/:id` | (login) Update an employee |
| DELETE | `/api/employees/:id` | (Admin only) Delete an employee |

### Example employee body

```json
{
  "name": "Ayesha Khan",
  "email": "ayesha@example.com",
  "phone": "+92 300 1234567",
  "department": "Engineering",
  "designation": "Frontend Developer",
  "status": "Active"
}
```

## Validation and responses

The API checks required fields, email format, department, status and basic phone/name lengths. MongoDB also has a unique index on email. Typical responses use `201` for creation, `200` for successful reads/updates/deletes, `400` for invalid input, `401` when not logged in, `403` for insufficient role, `404` when a record is missing, and `409` for duplicate email.

## Screenshots

Add screenshots to a `screenshots/` folder and link them here (login, dashboard, add/edit form, search/filter, Employee role without delete button).

## Notes and known limitations

- JWT is stored in `localStorage` (simple, but httpOnly cookies would be safer against XSS).
- Registration is Admin-only through the API (no UI for it); demo users come from `npm run seed`.
- No pagination, refresh tokens or automated tests.


## Screenshots

### Login
![Login](screenshots/login.png)

### Admin dashboard
![Admin dashboard](screenshots/dashboard-admin.png)

### Add / Edit employee
![Add employee](screenshots/add.png)
![edit employee](screenshots/edit.png)

### Search and filter
![Search and filter](screenshots/search-filter.png)


### Delete
![Search and filter](screenshots/delete.png)

### Validation
![Validation errors](screenshots/validation.png)

### Employee role (no delete button)
![Employee dashboard](screenshots/dashboard-employee.png)