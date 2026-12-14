# Industrial Maintenance Management System

A local MERN-stack application for registering industrial equipment and
managing maintenance work orders.

## Project Overview and Objectives

The Industrial Maintenance Management System provides a central place to
maintain equipment records and track maintenance work orders. Its
objectives are to:

-   Maintain an organized register of industrial equipment.
-   Create and track maintenance work orders.
-   Search equipment and filter work orders.
-   Review equipment and maintenance activity through a dashboard.

This project is a local working prototype. It is not presented as a
production-deployed system.

## Features

### Dashboard

-   Displays equipment and maintenance summary counts.
-   Shows recent work orders.

### Equipment Management

-   Create, view, search, update, and delete equipment records.
-   Store equipment details such as asset code, name, category,
    location, manufacturer, status, installation date, and notes.
-   Validate equipment input and handle duplicate asset codes.

### Work Order Management

-   Create, view, update, and delete work orders.
-   Search work orders and filter them by status.
-   Track work-order status and priority.

### Backend Validation and Error Handling

-   Validate equipment request data and asset-code format.
-   Return appropriate responses for invalid input, invalid record IDs,
    missing records, and duplicate asset codes.
-   Handle malformed and oversized JSON requests.
-   Return a generic response for unexpected server errors.

## Technology Stack

  Layer                 Technologies
  --------------------- --------------------------------
  Frontend              React 18, Vite 6, Lucide React
  Backend               Node.js, Express 4
  Database and ODM      MongoDB, Mongoose 8
  Supporting packages   CORS, dotenv, concurrently

## MERN Architecture

The application follows a client-server architecture:

1.  **React frontend:** The Vite-served React application renders the
    dashboard, equipment management, and work-order management screens.
2.  **Frontend API layer:** `frontend/src/api.js` sends HTTP requests to
    the backend.
3.  **Express backend:** `backend/server.js` configures the API server
    and mounts the equipment and work-order routes.
4.  **Routes and models:** Route handlers process requests and use
    Mongoose models to validate and access records.
5.  **MongoDB:** Mongoose persists equipment and work-order records in
    MongoDB. The connection is configured through `MONGODB_URI` in
    `backend/.env`.

High-level request flow:

``` text
React UI
   |
   v
frontend/src/api.js
   |
   | HTTP / JSON
   v
Express API (backend/server.js)
   |
   v
API route handlers
   |
   v
Mongoose models
   |
   v
MongoDB
```

## Requirements

-   Node.js 20.19+ or 22.12+.
-   npm.
-   MongoDB Community Server running locally, or access to a MongoDB
    Atlas database.
-   VS Code and the Code0 extension for the assessment workflow.

MongoDB Compass is a database GUI; it does not replace the MongoDB
server.

## Installation and Execution

### 1. Start MongoDB

Start your local MongoDB Community Server, or make sure your development
MongoDB Atlas database is accessible.

### 2. Configure the backend environment

Create a file named `.env` inside the `backend` directory:

``` text
MONGODB_URI=mongodb://127.0.0.1:27017/industrial_maintenance
```

For MongoDB Atlas, use your own development connection string instead.
Do not publish the connection string, username, or password.

Do not commit `backend/.env` to GitHub.

### 3. Install dependencies

Open PowerShell in the project root and run:

``` powershell
npm install
npm run install:all
```

### 4. Start the application

From the project root, run:

``` powershell
npm run dev
```

Open the frontend at:

-   Frontend: `http://localhost:5173`
-   Backend API: `http://localhost:5000`

### 5. Run the services separately (optional)

If you prefer separate terminals, open two PowerShell terminals in the
project root.

**Terminal 1 --- backend**

``` powershell
npm run dev --prefix backend
```

**Terminal 2 --- frontend**

``` powershell
npm run dev --prefix frontend
```

## API Endpoints

The backend mounts the API under `/api`.

### General

  Method   Endpoint           Purpose
  -------- ------------------ -------------------
  GET      `/api/health`      Health check
  GET      `/api/dashboard`   Dashboard summary

### Equipment

  -----------------------------------------------------------------------
  Method                  Endpoint                Purpose
  ----------------------- ----------------------- -----------------------
  GET                     `/api/equipment`        List equipment;
                                                  supports the search
                                                  query parameter

  POST                    `/api/equipment`        Create equipment

  GET                     `/api/equipment/:id`    Retrieve equipment by
                                                  ID

  PUT                     `/api/equipment/:id`    Update equipment

  DELETE                  `/api/equipment/:id`    Delete equipment
  -----------------------------------------------------------------------

### Work Orders

  ------------------------------------------------------------------------
  Method                  Endpoint                 Purpose
  ----------------------- ------------------------ -----------------------
  GET                     `/api/work-orders`       List work orders;
                                                   supports search and
                                                   status query parameters

  POST                    `/api/work-orders`       Create a work order

  GET                     `/api/work-orders/:id`   Retrieve a work order
                                                   by ID

  PUT                     `/api/work-orders/:id`   Update a work order

  DELETE                  `/api/work-orders/:id`   Delete a work order
  ------------------------------------------------------------------------

`PATCH` is not implemented for work orders.

## Backend Validation and Error-Handling Test Results

The following results were obtained during the reported local
development verification:

  -----------------------------------------------------------------------
  Test                                Observed result
  ----------------------------------- -----------------------------------
  Backend JavaScript syntax checks    All six approved `node --check`
                                      commands passed

  Valid equipment creation            HTTP 201

  Invalid asset-code format           HTTP 400

  Duplicate asset code                HTTP 409 after restarting the
                                      backend

  Invalid equipment ID                HTTP 400

  Invalid work-order ID               HTTP 400

  Missing equipment record            HTTP 404

  Missing work-order record           HTTP 404

  Invalid equipment/work-order search HTTP 400
  filters                             

  Malformed JSON request              HTTP 400

  Oversized JSON request              HTTP 413

  Work-order creation                 HTTP 201

  Work-order retrieval                HTTP 200

  Work-order update                   HTTP 200

  Work-order deletion                 HTTP 200

  GET after work-order deletion       HTTP 404
  -----------------------------------------------------------------------

### Unexpected error middleware check

An isolated HTTP test used the project's actual error-handling
middleware in a temporary in-memory Express application. It supplied a
synthetic error containing fake test credentials.

Observed output:

``` text
HTTP_STATUS: 500
BODY: {"success":false,"message":"Internal server error."}
RESPONSE_SANITIZED: PASS
SERVER_LOG_REDACTION: PASS
```

This was an isolated middleware test. It was **not** a test of an
unexpected failure through the complete running application and its
database connection. The test did not modify database records or add a
permanent test endpoint.

## Frontend Manual Test Results

The following frontend workflows were manually tested and reported as
successful:

-   Dashboard loads and displays its summary.
-   Equipment Management: equipment can be added and appears in the
    list.
-   Equipment records remain visible after refreshing the page.
-   Work Order Management: a work order can be created and appears in
    the list.
-   Equipment search works.
-   Work-order status filtering works.
-   Work-order status updates remain after refreshing the page.

## Project Structure

``` text
industrial-maintenance-system/
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── src/
│       ├── config/
│       │   └── db.js
│       ├── middleware/
│       │   └── errorMiddleware.js
│       ├── models/
│       │   ├── Equipment.js
│       │   └── WorkOrder.js
│       └── routes/
│           ├── equipmentRoutes.js
│           └── workOrderRoutes.js
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       └── styles.css
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## MongoDB Compass

For a local MongoDB server, connect MongoDB Compass to:

``` text
mongodb://127.0.0.1:27017
```

The `industrial_maintenance` database and its collections are created
when records are first saved.

## AI-Assisted Development with Code0

Code0 was used as a development assistant for source-code inspection,
planning, implementation support, and debugging. The following
activities reflect the work performed during this project.

### 1. Backend validation review and implementation planning

-   **Code0 contribution:** Reviewed backend validation and error
    handling, then prepared an implementation plan.
-   **My independent verification:** Selected the asset-code rule (2--30
    characters, letters and numbers separated by single hyphens) and
    requested a verification checklist before approving the plan.
-   **Outcome:** The implementation plan was approved with the selected
    validation rules and manual test scenarios.

### 2. Backend validation and error-handling implementation

-   **Code0 contribution:** Updated the approved backend model,
    equipment and work-order routes, error middleware, and server
    configuration.
-   **My independent verification:** The six approved JavaScript syntax
    checks passed. Manual API results are listed in the backend test
    section.
-   **Outcome:** Backend validation and error handling were implemented
    while retaining the existing API endpoint paths.

### 3. Equipment API validation and duplicate-key debugging

-   **Code0 contribution:** Helped prepare API test requests and
    investigated a duplicate asset-code request that initially returned
    HTTP 500.
-   **My independent verification:** Tested valid equipment creation,
    invalid asset-code format, duplicate asset code, invalid IDs,
    missing records, invalid search filters, malformed JSON, and
    oversized JSON.
-   **Outcome:** The duplicate request returned HTTP 409 after the
    backend was restarted. The other listed scenarios returned their
    recorded expected status codes.

### 4. Work-order model review and CRUD verification

-   **Code0 contribution:** Inspected the WorkOrder model and routes,
    explained required fields and accepted enum values, and provided
    PowerShell test requests.
-   **My independent verification:** Tested work-order creation,
    retrieval, update, and deletion.
-   **Outcome:** Create returned HTTP 201, read returned HTTP 200,
    update returned HTTP 200, delete returned HTTP 200, and a subsequent
    GET returned HTTP 404.

### 5. Unexpected-error response sanitization

-   **Code0 contribution:** Prepared an isolated HTTP test using the
    existing error middleware and fake credentials, without adding a
    permanent test route or accessing MongoDB.
-   **My independent verification:** Checked the HTTP status and
    response body, and checked that the captured server log redacted the
    fake MongoDB URI.
-   **Outcome:** HTTP 500 was returned with a generic response.
    `RESPONSE_SANITIZED: PASS` and `SERVER_LOG_REDACTION: PASS`. This
    was an isolated middleware test, not a full application API test.

## Known Limitations

-   The application does not include authentication.
-   Role-based access control is not implemented.
-   Email notifications are not implemented.
-   Production deployment is not configured.
-   The project is a local working prototype and is not documented as
    production-ready.

## Security Note

-   Keep `backend/.env` private.
-   Never commit MongoDB connection strings, usernames, passwords, or
    other credentials.
-   The current prototype does not provide authentication or role-based
    access control. Do not expose it publicly as a production service
    without appropriate security controls.
