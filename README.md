# Industrial Maintenance Management System

A MERN-stack starter application for tracking industrial equipment, breakdown reports, and maintenance work orders.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- VS Code (Code0 extension is required by the assessment)

## Quick start (Windows / PowerShell)

1. Extract this ZIP.
2. Start MongoDB Server. MongoDB Compass is a database GUI; it does not replace the MongoDB Server.
3. Copy `backend/.env.example` to `backend/.env`.
4. If using local MongoDB, keep `MONGODB_URI=mongodb://127.0.0.1:27017/industrial_maintenance`.
5. Open a terminal in the extracted project folder and run:

```bash
npm install
npm run install:all
npm run dev
```

6. Open http://localhost:5173. The API runs at http://localhost:5000.

If you prefer separate terminals:
- Terminal 1: `npm run dev --prefix backend`
- Terminal 2: `npm run dev --prefix frontend`

## Features
- Dashboard summary: equipment count, open breakdowns, open work orders, and recent activity.
- Equipment CRUD: create, view, update, search, and delete equipment.
- Work order CRUD: create, view, update status, search, and delete work orders.
- Input validation and consistent API error responses.
- MongoDB persistence through Mongoose.
- Responsive React interface.

## API endpoints
- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/equipment?search=...`
- `POST /api/equipment`
- `GET /api/equipment/:id`
- `PUT /api/equipment/:id`
- `DELETE /api/equipment/:id`
- `GET /api/work-orders?search=...&status=...`
- `POST /api/work-orders`
- `GET /api/work-orders/:id`
- `PUT /api/work-orders/:id`
- `DELETE /api/work-orders/:id`

## Project structure
```text
industrial-maintenance-system/
├── backend/
│   ├── src/config/db.js
│   ├── src/models/
│   ├── src/routes/
│   ├── src/middleware/
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   └── index.html
├── package.json
└── README.md
```

## MongoDB Compass
Connect Compass to `mongodb://127.0.0.1:27017`. The database `industrial_maintenance` and its collections are created automatically when the first records are saved.

## Code0 AI development log (complete this honestly)
The assessment email asks for 3–5 real development activities using Code0. Do not claim activities you did not perform. During your own development, record:
1. Task/prompt used in Code0:
   - What Code0 suggested:
   - What you changed or verified independently:
   - Outcome:
2. Task/prompt used in Code0:
   - What Code0 suggested:
   - What you changed or verified independently:
   - Outcome:
3. Task/prompt used in Code0:
   - What Code0 suggested:
   - What you changed or verified independently:
   - Outcome:

## Before submission
- Test each workflow manually.
- Replace sample/placeholder details with your own.
- Add screenshots or a short screen recording.
- Create a public GitHub repository and push the project.
- Never commit `backend/.env` or database credentials.
- Be prepared to explain every file and API route. AI-generated code must be understood and verified by you.

## Known limitations
- This assessment starter does not include user authentication, role-based access, email notifications, or deployment configuration.
- It is intended as a local working prototype. Review and test before public deployment.
