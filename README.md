## University Gate Security Checker System

University Gate Security Checker System is a full-stack web application designed to help university security personnel manage student information and monitor university gate entries through a barcode scanning. The system allows administrators to manage registered students, manage gate checkpoints, view entry logs, and verify student barcodes.

## Live links

- Frontend: https://university-gate-security-checker-fu.vercel.app/
- Backend API: https://parsu-gate-security-api.onrender.com
- Repository: https://github.com/niea1196/UniversityGateSecurityChecker-FullStack.git

## Tech stack

- Frontend: React 19, Vite, JavaScript
- Backend: Node.js, Express.js
- Database: Supabase (PostgreSQL)
- Barcode Scanning: ZXing Browser
- Database Connection: PostgreSQL ("pg" library)
- Version Control: GitHub

## Main table and features

The major CRUD table is "users".

Features:

- Display a list of registered students.
- Search students by name, barcode, or course.
- Add new student records.
- Edit existing student information.
- Delete student records.
- Validate required student information.
- Check for duplicate student barcodes.
- Manage student account status (Active or Inactive).

The "users" table contains the following fields:

- "user_id"
- "barcode"
- "user_name"
- "user_course"
- "contact_number"
- "user_status"

## Supporting features

- Barcode Scanner: Uses the device camera to scan student barcodes and verify student information.
- Gate Checkpoints: Allows administrators to add, view, update, and delete gate checkpoint information.
- Entry Logs: Displays recorded barcode scanning activities, including student information, gate checkpoint, date, time, and verification status.
- Security Records: Displays student entry records and their corresponding status.

## API endpoints

Method| Route| Purpose  
GET| "/api/users"| Retrieve and search students  
POST| "/api/users"| Add a student  
PUT| "/api/users/:id"| Update student information  
DELETE| "/api/users/:id"| Delete a student  
GET| "/api/gates"| Retrieve active gate checkpoints  
POST| "/api/gates"| Add a gate checkpoint  
PUT| "/api/gates/:id"| Update a gate checkpoint  
DELETE| "/api/gates/:id"| Delete a gate checkpoint  
GET| "/api/logs"| Retrieve entry logs  
GET| "/api/records"| Retrieve security records  
POST| "/api/scanner/verify"| Verify a student barcode  

## Security

- Uses parameterized SQL queries with PostgreSQL placeholders ("$1", "$2", etc.) to help prevent SQL injection.
- Validates required fields before adding or updating student information.
- Checks for duplicate barcodes.
- Validates barcode input to ensure it contains exactly 9 digits.
- Checks student registration and account status during barcode verification.
- Uses environment variables for database connection credentials.
- Handles database errors and returns appropriate HTTP responses.

## Running locally

1. Clone the GitHub repository.
2. Open the project folder.

## Backend setup:

1. Navigate to the "backend" folder.
2. Install dependencies using "npm install".
3. Create a ".env" file and configure your Supabase PostgreSQL connection string using "DATABASE_URL".
4. Run "npm start" to start the backend server.

## Frontend setup:

1. Navigate to the "frontend" folder.
2. Installs dependencies using "npm install".
3. Configure the API base URL in "frontend/src/config.js".
4. Run "npm run dev" to start the frontend development server.

## Database

- Database Platform: Supabase
- Database Type: PostgreSQL
- Main CRUD table: "users"
- Database connection is handled by the backend using the "pg" library.
- SQL queries are executed through the Express controllers.

## Deployment

The frontend communicates with the backend API, while the backend handles database operations and retrieves or updates information stored in Supabase.

## Author

**Name:** Pollarco, Danaya C.<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Leonardo, Andrea Mae B.

**Section:** BSIT 3A
