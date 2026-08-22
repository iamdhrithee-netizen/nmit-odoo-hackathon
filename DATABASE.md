# Dayflow Database Handoff

## Connection

PostgreSQL database: `dayflow`

Local development connection settings:

```text
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dayflow
DB_USER=postgres
DB_PASSWORD=<local PostgreSQL password>
```

The backend reads these settings from `backend/.env` and builds the SQLAlchemy URL automatically:

```powershell
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dayflow
DB_USER=postgres
DB_PASSWORD=<local PostgreSQL password>
JWT_SECRET=<long random secret>
```

Do not commit `backend/.env` or expose these values in logs. The password is intentionally omitted from source code.

Keep the password in an uncommitted environment file. Never store it in source code or commit `.env`.

## Schema Files

- Schema: `backend/database/schema/dayflow_schema.sql`
- Demo data: `backend/database/seed/dayflow_seed.sql`

## Tables

### `users`

Stores login identity data. `password_hash` must contain a secure hash only; never store plaintext passwords.

| Column | Type | Required | Notes |
|---|---|---:|---|
| `id` | integer identity | yes | Primary key |
| `email` | text | yes | Case-insensitive unique index |
| `password_hash` | text | yes | Hash only |
| `role` | `user_role` | yes | `EMPLOYEE`, `HR`, or `ADMIN` |
| `email_verified` | boolean | yes | Defaults to `false` |
| `created_at`, `updated_at` | timestamptz | yes | Defaults to current time |

### `employees`

Stores the employee profile, job details, and current salary structure.

| Column | Type | Required | Notes |
|---|---|---:|---|
| `id` | integer identity | yes | Primary key |
| `user_id` | integer | yes | Unique foreign key to `users.id` |
| `employee_id` | varchar(30) | yes | Unique business identifier |
| `first_name`, `last_name` | varchar(100) | yes | Personal details |
| `phone` | varchar(30) | no | Personal detail |
| `address` | text | no | Personal detail |
| `profile_picture_url` | text | no | File reference or URL |
| `department`, `designation` | varchar(100) | yes | Job details |
| `joining_date` | date | yes | Job detail |
| `employment_status` | enum | yes | `ACTIVE`, `ON_LEAVE`, `INACTIVE`, `TERMINATED` |
| `basic_salary`, `allowances`, `deductions` | numeric(12,2) | yes | Cannot be negative |
| `net_salary` | numeric(12,2) | yes | Generated as basic + allowances - deductions |
| `created_at`, `updated_at` | timestamptz | yes | Defaults to current time |

### `attendance`

Stores one daily attendance record per employee.

| Column | Type | Required | Notes |
|---|---|---:|---|
| `id` | integer identity | yes | Primary key |
| `employee_id` | integer | yes | Foreign key to `employees.id` |
| `attendance_date` | date | yes | One record per employee/date |
| `check_in`, `check_out` | timestamptz | no | Check-out cannot precede check-in |
| `status` | enum | yes | `PRESENT`, `ABSENT`, `HALF_DAY`, `LEAVE` |
| `created_at`, `updated_at` | timestamptz | yes | Defaults to current time |

### `leave_requests`

Stores employee leave applications and HR/Admin review information.

| Column | Type | Required | Notes |
|---|---|---:|---|
| `id` | integer identity | yes | Primary key |
| `employee_id` | integer | yes | Foreign key to `employees.id` |
| `leave_type` | enum | yes | `PAID`, `SICK`, `UNPAID` |
| `start_date`, `end_date` | date | yes | Start cannot be after end |
| `reason` | text | no | Employee explanation |
| `status` | enum | yes | Defaults to `PENDING`; `APPROVED` or `REJECTED` after review |
| `review_comment` | text | no | HR/Admin comment |
| `created_at`, `updated_at` | timestamptz | yes | Defaults to current time |

### `payroll`

Stores monthly payroll snapshots. These preserve historical salary values even if the current employee salary changes.

| Column | Type | Required | Notes |
|---|---|---:|---|
| `id` | integer identity | yes | Primary key |
| `employee_id` | integer | yes | Foreign key to `employees.id` |
| `month` | smallint | yes | 1 through 12 |
| `year` | smallint | yes | 2000 through 2100 |
| `basic_salary`, `allowances`, `deductions` | numeric(12,2) | yes | Cannot be negative |
| `net_salary` | numeric(12,2) | yes | Generated as basic + allowances - deductions |
| `created_at`, `updated_at` | timestamptz | yes | Defaults to current time |

### `documents`

Stores metadata and a reference to the actual file. Binary files are not stored in PostgreSQL.

| Column | Type | Required | Notes |
|---|---|---:|---|
| `id` | integer identity | yes | Primary key |
| `employee_id` | integer | yes | Foreign key to `employees.id` |
| `document_type` | varchar(50) | yes | For example `CONTRACT` or `ID_PROOF` |
| `document_name` | varchar(255) | yes | Display/file name |
| `file_url` | text | yes | Storage path or URL |
| `uploaded_at` | timestamptz | yes | Defaults to current time |

## Relationships

- One `users` row has one `employees` row through `employees.user_id`.
- One employee has many `attendance` rows.
- One employee has many `leave_requests` rows.
- One employee has many `payroll` rows.
- One employee has many `documents` rows.
- Employee, attendance, leave, payroll, and document rows are deleted when their employee is deleted (`ON DELETE CASCADE`).

## Important Constraints and Indexes

- User email is unique without regard to letter case.
- Employee `employee_id` is unique.
- `attendance(employee_id, attendance_date)` is unique.
- `payroll(employee_id, month, year)` is unique.
- Salary amounts cannot be negative, and deductions cannot exceed salary plus allowances.
- Leave start date cannot be after end date.
- Attendance check-out cannot be before check-in.
- Foreign keys reject references to missing employees or users.
- Indexes support employee attendance, leave, payroll history, and documents searches.

## Example Queries

```sql
-- Find an employee by business employee ID
SELECT * FROM employees WHERE employee_id = 'EMP-1001';

-- Get attendance history
SELECT * FROM attendance
WHERE employee_id = 1
ORDER BY attendance_date DESC;

-- Get pending leave requests
SELECT * FROM leave_requests
WHERE status = 'PENDING'
ORDER BY created_at;

-- Approve a leave request
UPDATE leave_requests
SET status = 'APPROVED', review_comment = 'Approved by HR.', updated_at = CURRENT_TIMESTAMP
WHERE id = 1;

-- Get payroll history
SELECT * FROM payroll
WHERE employee_id = 1
ORDER BY year DESC, month DESC;
```

## SQLAlchemy Handoff

The PostgreSQL tables are the source of truth. A SQLAlchemy model is Python's mapping of a table; it is not an API endpoint or a Pydantic request/response schema. The FastAPI teammate can map each table to a model using the same table and column names, PostgreSQL enum values, foreign keys, unique constraints, and numeric types.

No FastAPI routes, authentication implementation, JWT logic, or business logic are included in this database work.

## Demo Data

The seed script creates four fake users, four employees, four attendance records, three leave requests, three payroll records, and three documents. All names, contact details, emails, URLs, and password hash values are demo-only. Each seeded account uses the fake password `DemoPass123!`.
