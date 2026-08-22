-- Fake Dayflow demo data. Password values are scrypt hashes for DemoPass123! only.

INSERT INTO users (email, password_hash, role, email_verified)
VALUES
    ('maya.employee@example.com', 'scrypt$16384$8$1$7CctxnQuu0kHOXW7bmOrlA$bARyidZVmg1SzoA_ExKP-EDjflOGDMZfqkZRczB4TZWeWynp3uZ-VVHHY8wmE7q8wkUTf9--ECy5bNzRVbZ94Q', 'EMPLOYEE', TRUE),
    ('noah.employee@example.com', 'scrypt$16384$8$1$7CctxnQuu0kHOXW7bmOrlA$bARyidZVmg1SzoA_ExKP-EDjflOGDMZfqkZRczB4TZWeWynp3uZ-VVHHY8wmE7q8wkUTf9--ECy5bNzRVbZ94Q', 'EMPLOYEE', TRUE),
    ('olivia.hr@example.com', 'scrypt$16384$8$1$7CctxnQuu0kHOXW7bmOrlA$bARyidZVmg1SzoA_ExKP-EDjflOGDMZfqkZRczB4TZWeWynp3uZ-VVHHY8wmE7q8wkUTf9--ECy5bNzRVbZ94Q', 'HR', TRUE),
    ('liam.admin@example.com', 'scrypt$16384$8$1$7CctxnQuu0kHOXW7bmOrlA$bARyidZVmg1SzoA_ExKP-EDjflOGDMZfqkZRczB4TZWeWynp3uZ-VVHHY8wmE7q8wkUTf9--ECy5bNzRVbZ94Q', 'ADMIN', TRUE)
ON CONFLICT ((LOWER(email))) DO UPDATE
SET password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role,
    email_verified = EXCLUDED.email_verified,
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO employees (
    user_id, employee_id, first_name, last_name, phone, address,
    department, designation, joining_date, employment_status,
    basic_salary, allowances, deductions
)
SELECT id, 'EMP-1001', 'Maya', 'Patel', '+1-555-0101', '100 Example Street',
    'Engineering', 'Software Engineer', DATE '2024-01-15', 'ACTIVE'::employment_status,
       65000.00, 5000.00, 1500.00
FROM users WHERE email = 'maya.employee@example.com'
UNION ALL
SELECT id, 'EMP-1002', 'Noah', 'Kim', '+1-555-0102', '200 Example Avenue',
    'Design', 'Product Designer', DATE '2023-08-01', 'ACTIVE'::employment_status,
       60000.00, 4000.00, 1200.00
FROM users WHERE email = 'noah.employee@example.com'
UNION ALL
SELECT id, 'EMP-1003', 'Olivia', 'Reed', '+1-555-0103', '300 Example Road',
    'Human Resources', 'HR Officer', DATE '2022-05-10', 'ACTIVE'::employment_status,
       72000.00, 6000.00, 1800.00
FROM users WHERE email = 'olivia.hr@example.com'
UNION ALL
SELECT id, 'EMP-1004', 'Liam', 'Stone', '+1-555-0104', '400 Example Lane',
    'Management', 'Administrator', DATE '2021-03-20', 'ACTIVE'::employment_status,
       80000.00, 8000.00, 2000.00
FROM users WHERE email = 'liam.admin@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, status)
SELECT id, DATE '2026-08-17', TIMESTAMPTZ '2026-08-17 09:00:00+00', TIMESTAMPTZ '2026-08-17 17:00:00+00', 'PRESENT'::attendance_status
FROM employees WHERE employee_id = 'EMP-1001'
UNION ALL
SELECT id, DATE '2026-08-18', NULL, NULL, 'ABSENT'::attendance_status
FROM employees WHERE employee_id = 'EMP-1001'
UNION ALL
SELECT id, DATE '2026-08-19', TIMESTAMPTZ '2026-08-19 09:15:00+00', TIMESTAMPTZ '2026-08-19 13:00:00+00', 'HALF_DAY'::attendance_status
FROM employees WHERE employee_id = 'EMP-1002'
UNION ALL
SELECT id, DATE '2026-08-20', NULL, NULL, 'LEAVE'::attendance_status
FROM employees WHERE employee_id = 'EMP-1002'
ON CONFLICT DO NOTHING;

INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status, review_comment)
SELECT id, 'PAID'::leave_type, DATE '2026-08-25', DATE '2026-08-26', 'Personal appointment', 'PENDING'::leave_status, NULL
FROM employees WHERE employee_id = 'EMP-1001'
UNION ALL
SELECT id, 'SICK'::leave_type, DATE '2026-07-10', DATE '2026-07-11', 'Recovery time', 'APPROVED'::leave_status, 'Approved by HR.'
FROM employees WHERE employee_id = 'EMP-1002'
UNION ALL
SELECT id, 'UNPAID'::leave_type, DATE '2026-06-05', DATE '2026-06-06', 'Personal travel', 'REJECTED'::leave_status, 'Dates conflict with a scheduled release.'
FROM employees WHERE employee_id = 'EMP-1001'
ON CONFLICT DO NOTHING;

INSERT INTO payroll (employee_id, month, year, basic_salary, allowances, deductions)
SELECT id, 7, 2026, 65000.00, 5000.00, 1500.00
FROM employees WHERE employee_id = 'EMP-1001'
UNION ALL
SELECT id, 7, 2026, 60000.00, 4000.00, 1200.00
FROM employees WHERE employee_id = 'EMP-1002'
UNION ALL
SELECT id, 7, 2026, 72000.00, 6000.00, 1800.00
FROM employees WHERE employee_id = 'EMP-1003'
ON CONFLICT DO NOTHING;

INSERT INTO documents (employee_id, document_type, document_name, file_url)
SELECT id, 'CONTRACT', 'maya-employment-contract.pdf', 'https://files.example.com/dayflow/EMP-1001/contract.pdf'
FROM employees WHERE employee_id = 'EMP-1001'
UNION ALL
SELECT id, 'ID_PROOF', 'noah-id-proof.pdf', 'https://files.example.com/dayflow/EMP-1002/id-proof.pdf'
FROM employees WHERE employee_id = 'EMP-1002'
UNION ALL
SELECT id, 'CERTIFICATE', 'olivia-hr-certificate.pdf', 'https://files.example.com/dayflow/EMP-1003/certificate.pdf'
FROM employees WHERE employee_id = 'EMP-1003'
ON CONFLICT DO NOTHING;
