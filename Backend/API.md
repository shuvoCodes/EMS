# API Documentation

This document describes the APIs currently registered by the FastAPI backend.

## Base URL

```
http://localhost:8000
```

The endpoint URLs below are exact URLs. The API prefix is `/api/v1` except for `/health` and `/health/ready`.

## Authentication

- Send JWT access tokens as `Authorization: Bearer <access_token>`.
- `POST /api/v1/auth/login` uses OAuth2 form data.
- Role restrictions are enforced by the backend dependencies.

## Academic Core & Routine/Calendar

### GET /api/v1/academic/years

List Academic Years

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/years

Create Academic Year

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `start_date` | `date | null` | Optional | - | - |
| `end_date` | `date | null` | Optional | - | - |
| `is_current` | `boolean` | Optional | false | - |

**Request JSON example:**

```json
{
  "name": "string",
  "start_date": "2026-12-23",
  "end_date": "2026-12-23",
  "is_current": false
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "name": "string",
  "start_date": "2026-12-23",
  "end_date": "2026-12-23",
  "is_current": false,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/mediums

List Mediums

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/mediums

Create Medium

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "name": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "name": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/shifts

List Shifts

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/shifts

Create Shift

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "name": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "name": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/groups

List Groups

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/groups

Create Group

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "name": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "name": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/classes

List Classes

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/classes

Create Class

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `numeric_level` | `integer` | Required | - | - |

**Request JSON example:**

```json
{
  "name": "string",
  "numeric_level": 0
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "name": "string",
  "numeric_level": 0,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/sections

Create Section

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Required | - | - |
| `name` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "class_id": 0,
  "name": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "class_id": 0,
  "name": "string",
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/sections

List Sections

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/subjects

Create Subject

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Required | - | - |
| `group_id` | `integer | null` | Optional | - | - |
| `name` | `string` | Required | - | - |
| `code` | `string | null` | Optional | - | - |
| `paper_group` | `string | null` | Optional | - | - |
| `paper_number` | `integer | null` | Optional | - | - |
| `is_fourth_subject` | `boolean` | Optional | false | - |
| `full_marks` | `integer` | Optional | 100 | - |
| `tutorial_full` | `integer` | Optional | 0 | - |
| `written_full` | `integer` | Optional | 70 | - |
| `mcq_full` | `integer` | Optional | 30 | - |
| `practical_full` | `integer` | Optional | 0 | - |
| `pass_marks` | `integer` | Optional | 33 | - |

**Request JSON example:**

```json
{
  "class_id": 0,
  "group_id": 0,
  "name": "string",
  "code": "string",
  "paper_group": "string",
  "paper_number": 0,
  "is_fourth_subject": false,
  "full_marks": 100,
  "tutorial_full": 0,
  "written_full": 70,
  "mcq_full": 30,
  "practical_full": 0,
  "pass_marks": 33
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "class_id": 0,
  "group_id": 0,
  "name": "string",
  "code": "string",
  "paper_group": "string",
  "paper_number": 0,
  "is_fourth_subject": false,
  "full_marks": 100,
  "tutorial_full": 0,
  "written_full": 70,
  "mcq_full": 30,
  "practical_full": 0,
  "pass_marks": 33,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/subjects

List Subjects

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/routines

Create Routine

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer` | Required | - | - |
| `class_id` | `integer` | Required | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `shift_id` | `integer | null` | Optional | - | - |
| `day_of_week` | `string` | Required | - | - |
| `period_no` | `integer` | Optional | 1 | - |
| `start_time` | `string` | Required | - | - |
| `end_time` | `string` | Required | - | - |
| `subject_id` | `integer` | Required | - | - |
| `teacher_employee_id` | `integer | null` | Optional | - | - |
| `room` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "academic_year_id": 0,
  "class_id": 0,
  "section_id": 0,
  "shift_id": 0,
  "day_of_week": "string",
  "period_no": 1,
  "start_time": "string",
  "end_time": "string",
  "subject_id": 0,
  "teacher_employee_id": 0,
  "room": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "academic_year_id": 0,
  "class_id": 0,
  "section_id": 0,
  "shift_id": 0,
  "day_of_week": "string",
  "period_no": 1,
  "start_time": "string",
  "end_time": "string",
  "subject_id": 0,
  "teacher_employee_id": 0,
  "room": "string",
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/routines

List Routines

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `day_of_week` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/calendar-events

Create Calendar Event

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer` | Required | - | - |
| `start_event_date` | `date` | Required | - | - |
| `end_event_date` | `date | null` | Optional | - | - |
| `title` | `string` | Required | - | - |
| `event_code` | `string` | Optional | "Ev" | - |
| `is_open_day` | `boolean` | Optional | true | - |
| `description` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "academic_year_id": 0,
  "start_event_date": "2026-12-23",
  "end_event_date": "2026-12-23",
  "title": "string",
  "event_code": "Ev",
  "is_open_day": true,
  "description": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "academic_year_id": 0,
  "start_event_date": "2026-12-23",
  "end_event_date": "2026-12-23",
  "title": "string",
  "event_code": "Ev",
  "is_open_day": true,
  "description": "string",
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/calendar-events

List Calendar Events

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer | null` | Optional | - | - |
| `start_date` | `date | null` | Optional | - | - |
| `end_date` | `date | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/auto-promote

Auto-promote students from source class/year to target class/year based on published exam results.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `source_academic_year_id` | `integer` | Required | - | - |
| `source_class_id` | `integer` | Required | - | - |
| `target_academic_year_id` | `integer` | Required | - | - |
| `target_class_id` | `integer` | Required | - | - |
| `exam_id` | `integer | null` | Optional | - | - |
| `promote_only_passed` | `boolean` | Optional | true | - |
| `student_ids` | `array[integer] | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "source_academic_year_id": 0,
  "source_class_id": 0,
  "target_academic_year_id": 0,
  "target_class_id": 0,
  "exam_id": 0,
  "promote_only_passed": true,
  "student_ids": []
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "promoted_count": 0,
  "skipped_count": 0,
  "promoted_student_ids": [],
  "skipped_student_ids": []
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Target class not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Accounts & Day Book Ledger

### GET /api/v1/accounts/ledger-accounts

List Ledger Accounts

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/accounts/ledger-accounts

Create Cash In Hand, Bank, or MFS (bKash/Nagad) ledger account.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `account_type` | `string` | Optional | "cash" | - |
| `account_number` | `string | null` | Optional | - | - |
| `opening_balance` | `number | string` | Optional | "0.00" | - |

**Request JSON example:**

```json
{
  "name": "string",
  "account_type": "cash",
  "account_number": "string",
  "opening_balance": "0.00"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "name": "string",
  "account_type": "cash",
  "account_number": "string",
  "opening_balance": "0.00",
  "id": 0,
  "institution_id": 0,
  "current_balance": "string",
  "is_active": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/accounts/vouchers

Post Cash Receipt, Expense (Conveyance/Entertainment/etc.), Bank Deposit, or Cash Withdraw.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `entry_date` | `date | null` | Optional | - | - |
| `ledger_account_id` | `integer` | Required | - | - |
| `entry_type` | `string` | Required | - | - |
| `head_name` | `string` | Required | - | - |
| `amount` | `number | string` | Required | - | - |
| `target_account_id` | `integer | null` | Optional | - | - |
| `description` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "entry_date": "2026-12-23",
  "ledger_account_id": 0,
  "entry_type": "string",
  "head_name": "string",
  "amount": 0,
  "target_account_id": 0,
  "description": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Target ledger account not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/accounts/day-book

Double-sided Day Book reconciliation: Opening Balance + Receipts = Expenses + Closing Balance.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `start_date` | `date | null` | Optional | - | - |
| `end_date` | `date | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "opening_balance": "string",
  "total_receipts": "string",
  "total_expenses": "string",
  "closing_balance": "string",
  "is_balanced": true,
  "account_balances": "string",
  "receipts": "string",
  "expenses": "string",
  "transfers": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Admissions & Students

### POST /api/v1/admissions

Create a new student admission application.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer` | Required | - | - |
| `medium_id` | `integer | null` | Optional | - | - |
| `shift_id` | `integer | null` | Optional | - | - |
| `class_id` | `integer` | Required | - | - |
| `group_id` | `integer | null` | Optional | - | - |
| `admission_type` | `string` | Optional | "New" | - |
| `student_type` | `string` | Optional | "Regular" | - |
| `student_name` | `string` | Required | - | - |
| `father_name` | `string` | Required | - | - |
| `mother_name` | `string` | Required | - | - |
| `dob` | `date` | Required | - | - |
| `birth_certificate_no` | `integer` | Required | - | - |
| `gender` | `string | null` | Optional | - | - |
| `religion` | `string | null` | Optional | - | - |
| `blood_group` | `string | null` | Optional | - | - |
| `mobile` | `string` | Required | - | - |
| `email` | `string | null` | Optional | - | - |
| `address` | `string | null` | Optional | - | - |
| `photo_url` | `string | null` | Optional | - | - |
| `previous_school` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "academic_year_id": 0,
  "medium_id": 0,
  "shift_id": 0,
  "class_id": 0,
  "group_id": 0,
  "admission_type": "New",
  "student_type": "Regular",
  "student_name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "previous_school": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "academic_year_id": 0,
  "medium_id": 0,
  "shift_id": 0,
  "class_id": 0,
  "group_id": 0,
  "admission_type": "New",
  "student_type": "Regular",
  "student_name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "previous_school": "string",
  "id": 0,
  "institution_id": 0,
  "application_no": "string",
  "status": "string",
  "remarks": "string",
  "enrolled_student_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/admissions

List Admissions

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `status_filter` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/admissions/{application_id}/decide

Approve (auto-enrolling Student) or reject an admission application.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `application_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `status` | `string` | Required | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `class_roll` | `integer | null` | Optional | - | - |
| `remarks` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "status": "string",
  "section_id": 0,
  "class_roll": 0,
  "remarks": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "academic_year_id": 0,
  "medium_id": 0,
  "shift_id": 0,
  "class_id": 0,
  "group_id": 0,
  "admission_type": "New",
  "student_type": "Regular",
  "student_name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "previous_school": "string",
  "id": 0,
  "institution_id": 0,
  "application_no": "string",
  "status": "string",
  "remarks": "string",
  "enrolled_student_id": 0
}
```

**Possible errors**

- `400 Bad Request` — `{"detail": "Status must be approved or rejected"}`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Admission application not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/students

Create Student

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_code` | `string | null` | Optional | - | - |
| `user_code` | `string | null` | Optional | - | - |
| `class_roll` | `integer` | Required | - | - |
| `name` | `string` | Required | - | - |
| `father_name` | `string` | Required | - | - |
| `mother_name` | `string` | Required | - | - |
| `dob` | `date` | Required | - | - |
| `birth_certificate_no` | `integer` | Required | - | - |
| `gender` | `string | null` | Optional | - | - |
| `religion` | `string | null` | Optional | - | - |
| `blood_group` | `string | null` | Optional | - | - |
| `mobile` | `string` | Required | - | - |
| `email` | `string | null` | Optional | - | - |
| `address` | `string | null` | Optional | - | - |
| `photo_url` | `string | null` | Optional | - | - |
| `is_active` | `boolean` | Optional | true | - |
| `admission_type` | `string` | Optional | "New" | - |
| `student_type` | `string` | Optional | "Regular" | - |
| `academic_year_id` | `integer` | Required | - | - |
| `medium_id` | `integer | null` | Optional | - | - |
| `shift_id` | `integer | null` | Optional | - | - |
| `class_id` | `integer` | Required | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `group_id` | `integer | null` | Optional | - | - |
| `fourth_subject_id` | `integer | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "student_code": "string",
  "user_code": "string",
  "class_roll": 0,
  "name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "is_active": true,
  "admission_type": "New",
  "student_type": "Regular",
  "academic_year_id": 0,
  "medium_id": 0,
  "shift_id": 0,
  "class_id": 0,
  "section_id": 0,
  "group_id": 0,
  "fourth_subject_id": 0
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "student_code": "string",
  "user_code": "string",
  "class_roll": 0,
  "name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "is_active": true,
  "admission_type": "New",
  "student_type": "Regular",
  "academic_year_id": 0,
  "medium_id": 0,
  "shift_id": 0,
  "class_id": 0,
  "section_id": 0,
  "group_id": 0,
  "fourth_subject_id": 0,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/students

List Students

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer | null` | Optional | - | - |
| `class_id` | `integer | null` | Optional | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `group_id` | `integer | null` | Optional | - | - |
| `is_active` | `boolean | null` | Optional | - | - |
| `search` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/students/{student_id}

Get Student

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "student_code": "string",
  "user_code": "string",
  "class_roll": 0,
  "name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "is_active": true,
  "admission_type": "New",
  "student_type": "Regular",
  "academic_year_id": 0,
  "medium_id": 0,
  "shift_id": 0,
  "class_id": 0,
  "section_id": 0,
  "group_id": 0,
  "fourth_subject_id": 0,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/students/{student_id}

Update Student

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_roll` | `integer | null` | Optional | - | - |
| `name` | `string | null` | Optional | - | - |
| `father_name` | `string | null` | Optional | - | - |
| `mother_name` | `string | null` | Optional | - | - |
| `dob` | `date | null` | Optional | - | - |
| `birth_certificate_no` | `integer | null` | Optional | - | - |
| `gender` | `string | null` | Optional | - | - |
| `religion` | `string | null` | Optional | - | - |
| `blood_group` | `string | null` | Optional | - | - |
| `mobile` | `string | null` | Optional | - | - |
| `email` | `string | null` | Optional | - | - |
| `address` | `string | null` | Optional | - | - |
| `photo_url` | `string | null` | Optional | - | - |
| `is_active` | `boolean | null` | Optional | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `group_id` | `integer | null` | Optional | - | - |
| `fourth_subject_id` | `integer | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "class_roll": 0,
  "name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "is_active": true,
  "section_id": 0,
  "group_id": 0,
  "fourth_subject_id": 0
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "student_code": "string",
  "user_code": "string",
  "class_roll": 0,
  "name": "string",
  "father_name": "string",
  "mother_name": "string",
  "dob": "2026-12-23",
  "birth_certificate_no": 0,
  "gender": "string",
  "religion": "string",
  "blood_group": "string",
  "mobile": "string",
  "email": "string",
  "address": "string",
  "photo_url": "string",
  "is_active": true,
  "admission_type": "New",
  "student_type": "Regular",
  "academic_year_id": 0,
  "medium_id": 0,
  "shift_id": 0,
  "class_id": 0,
  "section_id": 0,
  "group_id": 0,
  "fourth_subject_id": 0,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Attendance & Leave Engine

### POST /api/v1/attendance/students/mark

Mark or update daily student attendance per year, class, and date.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer` | Required | - | - |
| `class_id` | `integer` | Required | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `attendance_date` | `date` | Required | - | - |
| `records` | `array[object]` | Required | - | - |

**Request JSON example:**

```json
{
  "academic_year_id": 0,
  "class_id": 0,
  "section_id": 0,
  "attendance_date": "2026-12-23",
  "records": []
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/students/summary

Real-time Total / Present / Absent / Late student attendance aggregates.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `attendance_date` | `date` | Required | - | - |
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "date": "2026-12-23",
  "total": 0,
  "present": 0,
  "absent": 0,
  "late": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/students/previous-3-days

Teacher App: Previous 3 Days' Attendance Show.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Required | - | - |
| `reference_date` | `date | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/students/matrix

Date-range matrix report: Total Class Days, Present Days, Absent Days, Late Days.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Required | - | - |
| `start_date` | `date` | Required | - | - |
| `end_date` | `date` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/students/{student_id}/monthly-calendar

Student App monthly calendar combining P/A attendance with Ev/H/Ex events & Open Day.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `year` | `integer` | Required | - | - |
| `month` | `integer` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "student_id": 0,
  "student_name": "string",
  "year": "string",
  "month": "string",
  "days": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/attendance/employees/punch-in

Employee self-check-in: My Attendance (In Time).

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer | null` | Optional | - | - |
| `attendance_date` | `date | null` | Optional | - | - |
| `remark` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "employee_id": 0,
  "attendance_date": "2026-12-23",
  "remark": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "employee_id": 0,
  "attendance_date": "2026-12-23",
  "status": "string",
  "in_time": "2026-12-23T22:34:20Z",
  "out_time": "2026-12-23T22:34:20Z",
  "worked_hours": "string",
  "is_late": true,
  "remark": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/attendance/employees/punch-out

Employee self-check-out: My Attendance (Out Time) with worked hours calculation.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer | null` | Optional | - | - |
| `attendance_date` | `date | null` | Optional | - | - |
| `remark` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "employee_id": 0,
  "attendance_date": "2026-12-23",
  "remark": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "employee_id": 0,
  "attendance_date": "2026-12-23",
  "status": "string",
  "in_time": "2026-12-23T22:34:20Z",
  "out_time": "2026-12-23T22:34:20Z",
  "worked_hours": "string",
  "is_late": true,
  "remark": "string"
}
```

**Possible errors**

- `400 Bad Request` — `{"detail": "Cannot punch out before punching in"}`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/employees/daily-dashboard

Daily employee breakdown: Present, Absent, Late, Day Off, On Duty.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `attendance_date` | `date | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "date": "2026-12-23",
  "total_employees": "string",
  "present": 0,
  "absent": 0,
  "late": "string",
  "day_off": "string",
  "on_duty": "string",
  "records": []
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/employees/summary-matrix

Summary matrix (HD, DO, Pr, Ab, Lv) + detailed daily hours per employee.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `start_date` | `date` | Required | - | - |
| `end_date` | `date` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/leaves

Submit an employee leave application (default Casual Leave CL).

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer | null` | Optional | - | - |
| `leave_type` | `string` | Optional | "Casual Leave (CL)" | - |
| `leave_from` | `date` | Required | - | - |
| `leave_to` | `date` | Required | - | - |
| `reason` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "employee_id": 0,
  "leave_type": "Casual Leave (CL)",
  "leave_from": "2026-12-23",
  "leave_to": "2026-12-23",
  "reason": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "employee_id": 0,
  "leave_type": "string",
  "leave_from": "2026-12-23",
  "leave_to": "2026-12-23",
  "leave_days": 0,
  "reason": "string",
  "status": "string",
  "review_note": "string"
}
```

**Possible errors**

- `400 Bad Request` — `{"detail": "leave_to must be >= leave_from"}`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/leaves

List Leaves

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `status_filter` | `string | null` | Optional | - | - |
| `employee_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/leaves/{leave_id}/review

Approve or cancel a pending leave application.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `leave_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `status` | `string` | Required | - | - |
| `review_note` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "status": "string",
  "review_note": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "employee_id": 0,
  "leave_type": "string",
  "leave_from": "2026-12-23",
  "leave_to": "2026-12-23",
  "leave_days": 0,
  "reason": "string",
  "status": "string",
  "review_note": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Leave application not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Authentication & Users

### POST /api/v1/auth/login

Authenticate using OAuth2PasswordRequestForm (username/email + password) and issue JWT tokens.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/x-www-form-urlencoded`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `grant_type` | `string | null` | Optional | - | - |
| `username` | `string` | Required | - | - |
| `password` | `password` | Required | - | - |
| `scope` | `string` | Optional | "" | - |
| `client_id` | `string | null` | Optional | - | - |
| `client_secret` | `string | null` | Optional | - | - |

**Request example:**

```
grant_type=string&username=string&password=string&scope=&client_id=string&client_secret=string
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer",
  "expires_in": 0,
  "user": {
    "id": 0,
    "institution_id": 0,
    "username": "string",
    "email": "string",
    "full_name": "string",
    "role": "string",
    "phone": "string",
    "profile_image_url": "/uploads/string",
    "is_active": true,
    "student_profile_id": 0,
    "employee_profile_id": 0
  }
}
```

**Possible errors**

- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/refresh

Exchange a valid refresh token for a fresh access/refresh token pair.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `refresh_token` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "refresh_token": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer",
  "expires_in": 0,
  "user": {
    "id": 0,
    "institution_id": 0,
    "username": "string",
    "email": "string",
    "full_name": "string",
    "role": "string",
    "phone": "string",
    "profile_image_url": "/uploads/string",
    "is_active": true,
    "student_profile_id": 0,
    "employee_profile_id": 0
  }
}
```

**Possible errors**

- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/auth/me

Return the currently authenticated user profile.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "username": "string",
  "email": "string",
  "full_name": "string",
  "role": "string",
  "phone": "string",
  "profile_image_url": "/uploads/string",
  "is_active": true,
  "student_profile_id": 0,
  "employee_profile_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/auth/me

Update the authenticated user's own profile details.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `full_name` | `string` | Optional | - | Minimum 2 characters, maximum 150 characters |
| `email` | `string` | Optional | - | Valid email string |
| `phone` | `string` | Optional | - | - |

**Request JSON example:**

```json
{
  "full_name": "string",
  "email": "user@example.com",
  "phone": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "username": "string",
  "email": "user@example.com",
  "full_name": "string",
  "role": "string",
  "phone": "string",
  "profile_image_url": "/uploads/string",
  "is_active": true,
  "student_profile_id": 0,
  "employee_profile_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — Invalid profile field value.
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/me/profile-image

Upload and set the authenticated user's profile image.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Request body**

**Content-Type:** `multipart/form-data`

| Field | Type | Requirement | Allowed values |
|---|---|---|---|
| `file` | `file` | Required | PNG, JPEG, GIF, or WEBP; maximum 5 MB |

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "username": "string",
  "email": "user@example.com",
  "full_name": "string",
  "role": "string",
  "phone": "string",
  "profile_image_url": "/uploads/string",
  "is_active": true,
  "student_profile_id": 0,
  "employee_profile_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `413 Request Entity Too Large` — Profile image exceeds 5 MB.
- `415 Unsupported Media Type` — File is not a supported image or content does not match its type.
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/change-password

Update the authenticated user's password.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `current_password` | `string` | Required | - | - |
| `new_password` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "current_password": "string",
  "new_password": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `400 Bad Request` — `{"detail": "Current password is incorrect"}`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/logout

Revoke the supplied refresh token.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `refresh_token` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "refresh_token": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/users

Create a staff, teacher, accountant, student, or guardian user account.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `username` | `string` | Required | - | - |
| `password` | `string` | Required | - | - |
| `full_name` | `string` | Required | - | - |
| `email` | `string | null` | Optional | - | - |
| `phone` | `string | null` | Optional | - | - |
| `role` | `string` | Optional | "student" | - |
| `student_profile_id` | `integer | null` | Optional | - | - |
| `employee_profile_id` | `integer | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "username": "string",
  "password": "string",
  "full_name": "string",
  "email": "string",
  "phone": "string",
  "role": "student",
  "student_profile_id": 0,
  "employee_profile_id": 0
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "username": "string",
  "email": "string",
  "full_name": "string",
  "role": "string",
  "phone": "string",
  "is_active": true,
  "student_profile_id": 0,
  "employee_profile_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Employee profile not found"}`
- `409 Conflict` — `{"detail": "Username already exists"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/auth/users

List users within the current institution.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `role` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/auth/users/{user_id}

Update a user within the current institution.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `user_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `full_name` | `string | null` | Optional | - | - |
| `email` | `string | null` | Optional | - | - |
| `phone` | `string | null` | Optional | - | - |
| `role` | `string | null` | Optional | - | - |
| `is_active` | `boolean | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "full_name": "string",
  "email": "string",
  "phone": "string",
  "role": "string",
  "is_active": true
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "username": "string",
  "email": "string",
  "full_name": "string",
  "role": "string",
  "phone": "string",
  "is_active": true,
  "student_profile_id": 0,
  "employee_profile_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "User not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/users/{user_id}/reset-password

Reset a user password and revoke all of their refresh tokens.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `user_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `new_password` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "new_password": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "User not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Exams, Marks & Grading Engine

### POST /api/v1/exams

Create Exam

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer` | Required | - | - |
| `name` | `string` | Required | - | - |
| `term_code` | `string | null` | Optional | - | - |
| `start_date` | `date | null` | Optional | - | - |
| `end_date` | `date | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "academic_year_id": 0,
  "name": "string",
  "term_code": "string",
  "start_date": "2026-12-23",
  "end_date": "2026-12-23"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "academic_year_id": 0,
  "name": "string",
  "term_code": "string",
  "start_date": "2026-12-23",
  "end_date": "2026-12-23",
  "id": 0,
  "institution_id": 0,
  "is_published": true,
  "published_at": "2026-12-23T22:34:20Z"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams

List Exams

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/exams/schedules

Create Exam Schedule

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `class_id` | `integer` | Required | - | - |
| `subject_id` | `integer` | Required | - | - |
| `exam_date` | `date` | Required | - | - |
| `start_time` | `string` | Required | - | - |
| `end_time` | `string` | Required | - | - |
| `room` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "exam_id": 0,
  "class_id": 0,
  "subject_id": 0,
  "exam_date": "2026-12-23",
  "start_time": "string",
  "end_time": "string",
  "room": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "exam_id": 0,
  "class_id": 0,
  "subject_id": 0,
  "exam_date": "2026-12-23",
  "start_time": "string",
  "end_time": "string",
  "room": "string",
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams/{exam_id}/schedules

List Exam Schedules

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "<Resource> not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/exams/marks

Capture component marks (Tutorial, Written/CQ, MCQ, Practical, Absent flag).

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `subject_id` | `integer` | Required | - | - |
| `entries` | `array[object]` | Required | - | - |

**Request JSON example:**

```json
{
  "exam_id": 0,
  "subject_id": 0,
  "entries": []
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `400 Bad Request`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Exam not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams/{exam_id}/mark-list

Mark List view / Mark List Download with visibility toggles.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, teacher`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `subject_id` | `integer` | Required | - | - |
| `written_show` | `boolean` | Optional | true | - |
| `exam_roll_show` | `boolean` | Optional | true | - |
| `student_name_show` | `boolean` | Optional | true | - |
| `download_csv` | `boolean` | Optional | false | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "<Resource> not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/exams/{exam_id}/publish

Compute GPA, Paper I+II aggregation, 4th-subject bonus, ranks, and persist snapshots.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Exam not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams/{exam_id}/results

Tabulation Sheet / class result list from published snapshots.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `group_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "<Resource> not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams/{exam_id}/online-result

Public/portal Online Result lookup by exam_id and student_code.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_code` | `string` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "exam_id": 0,
  "student_id": 0,
  "class_id": 0,
  "section_id": 0,
  "group_id": 0,
  "total_exam_marks": "string",
  "obtained_total_marks": "string",
  "percentage": "string",
  "gpa": "string",
  "gpa_without_fourth": "string",
  "letter_grade": "string",
  "is_passed": true,
  "class_rank": 0,
  "group_rank": 0,
  "section_rank": 0,
  "subject_breakdown": []
}
```

**Possible errors**

- `404 Not Found` — `{"detail": "Result snapshot not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Fees & Payments

### GET /api/v1/fees/heads

List Fee Heads

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/fees/heads

Create Fee Head

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `code` | `string` | Required | - | - |
| `default_amount` | `number | string` | Optional | "0.00" | - |
| `is_monthly` | `boolean` | Optional | true | - |

**Request JSON example:**

```json
{
  "name": "string",
  "code": "string",
  "default_amount": "0.00",
  "is_monthly": true
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "name": "string",
  "code": "string",
  "default_amount": "0.00",
  "is_monthly": true,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/fees/bills/generate

Generate monthly or event student fee bills for a student or entire class.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer` | Required | - | - |
| `class_id` | `integer | null` | Optional | - | - |
| `student_id` | `integer | null` | Optional | - | - |
| `fee_head_id` | `integer` | Required | - | - |
| `billing_month` | `integer` | Required | - | - |
| `billing_label` | `string | null` | Optional | - | - |
| `fee_amount` | `number | string | null` | Optional | - | - |
| `waiver_amount` | `number | string` | Optional | "0.00" | - |
| `fine_amount` | `number | string` | Optional | "0.00" | - |
| `admission_fee` | `number | string | null` | Optional | - | - |
| `food_allowance` | `number | string | null` | Optional | - | - |
| `egg_khash_expense` | `number | string | null` | Optional | - | - |
| `miscellaneous_expense` | `number | string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "academic_year_id": 0,
  "class_id": 0,
  "student_id": 0,
  "fee_head_id": 0,
  "billing_month": 0,
  "billing_label": "string",
  "fee_amount": 0,
  "waiver_amount": "0.00",
  "fine_amount": "0.00",
  "admission_fee": 0,
  "food_allowance": 0,
  "egg_khash_expense": 0,
  "miscellaneous_expense": 0
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "No matching students found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/fees/bills/{bill_id}/adjust

Apply Waiver, Fine/Extra Payment, USPC, or Payment Adjust to a student bill.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `bill_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `waiver_amount` | `number | string | null` | Optional | - | - |
| `fine_amount` | `number | string | null` | Optional | - | - |
| `uspc` | `number | string | null` | Optional | - | - |
| `payment_adjust` | `number | string | null` | Optional | - | - |
| `admission_fee` | `number | string | null` | Optional | - | - |
| `food_allowance` | `number | string | null` | Optional | - | - |
| `egg_khash_expense` | `number | string | null` | Optional | - | - |
| `miscellaneous_expense` | `number | string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "waiver_amount": 0,
  "fine_amount": 0,
  "uspc": 0,
  "payment_adjust": 0,
  "admission_fee": 0,
  "food_allowance": 0,
  "egg_khash_expense": 0,
  "miscellaneous_expense": 0
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "student_id": 0,
  "academic_year_id": 0,
  "fee_head_id": 0,
  "billing_month": 0,
  "billing_label": "string",
  "fee_amount": "string",
  "waiver_amount": "string",
  "fine_amount": "string",
  "paid_amount": "string",
  "due_amount": "string",
  "uspc": "string",
  "payment_adjust": "string",
  "admission_fee": "string",
  "food_allowance": "string",
  "egg_khash_expense": "string",
  "miscellaneous_expense": "string",
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Fee bill not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/fees/bills

List Fee Bills

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer | null` | Optional | - | - |
| `academic_year_id` | `integer | null` | Optional | - | - |
| `status_filter` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/fees/reports/detail-payment-status

Annual 12-month student-by-student Paid/Due matrix (Detail Payment Status).

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `academic_year_id` | `integer` | Required | - | - |
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/fees/reports/collection

Payment Collection Report audit trail (Slip No, Date, Received By, Paid By, Paid Amount).

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `start_date` | `date | null` | Optional | - | - |
| `end_date` | `date | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "count": 0,
  "total_paid_bdt": "string",
  "transactions": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/payments/counter

Record a counter fee collection with Slip No, In-Word amount, Day Book entry & optional SMS.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |
| `fee_bill_id` | `integer | null` | Optional | - | - |
| `ledger_account_id` | `integer` | Required | - | - |
| `paid_amount` | `number | string` | Required | - | - |
| `payment_channel` | `string` | Optional | "Cash" | - |
| `paid_by` | `string` | Optional | "Guardian/Student" | - |
| `payment_date` | `date | null` | Optional | - | - |
| `payment_note` | `string | null` | Optional | - | - |
| `send_sms` | `boolean` | Optional | false | - |

**Request JSON example:**

```json
{
  "student_id": 0,
  "fee_bill_id": 0,
  "ledger_account_id": 0,
  "paid_amount": 0,
  "payment_channel": "Cash",
  "paid_by": "Guardian/Student",
  "payment_date": "2026-12-23",
  "payment_note": "string",
  "send_sms": false
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "student_id": 0,
  "fee_bill_id": 0,
  "ledger_account_id": 0,
  "slip_no": "string",
  "inv_no": "string",
  "ps_no": "string",
  "inv_date": "2026-12-23",
  "payment_channel": "string",
  "gateway_name": "string",
  "gateway_trx_id": "string",
  "is_online": true,
  "paid_amount": "string",
  "in_words": "string",
  "payment_date": "2026-12-23",
  "status": "string",
  "received_by": "string",
  "paid_by": "string",
  "payment_note": "string",
  "send_sms": true,
  "verified_at": "2026-12-23T22:34:20Z"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Fee bill not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/payments/online/initiate

Initiate checkout via bKash, Nagad, CellFin, or SSLCommerz (generates Inv No & PS No).

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |
| `fee_bill_id` | `integer` | Required | - | - |
| `gateway_name` | `string` | Required | - | - |
| `paid_amount` | `number | string` | Required | - | - |
| `paid_by` | `string` | Optional | "Guardian/Student" | - |

**Request JSON example:**

```json
{
  "student_id": 0,
  "fee_bill_id": 0,
  "gateway_name": "string",
  "paid_amount": 0,
  "paid_by": "Guardian/Student"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "transaction_id": 0,
  "inv_no": "string",
  "ps_no": "string",
  "gateway_name": "string",
  "amount": 0,
  "checkout_url": "string",
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Fee bill not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/payments/online/webhook

Idempotent webhook/IPN callback for bKash, Nagad, CellFin, and SSLCommerz.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `inv_no` | `string` | Required | - | - |
| `gateway_name` | `string` | Required | - | - |
| `gateway_trx_id` | `string` | Required | - | - |
| `status` | `string` | Required | - | - |
| `paid_amount` | `number | string` | Required | - | - |
| `ledger_account_id` | `integer | null` | Optional | - | - |
| `send_sms` | `boolean` | Optional | true | - |

**Request JSON example:**

```json
{
  "inv_no": "string",
  "gateway_name": "string",
  "gateway_trx_id": "string",
  "status": "string",
  "paid_amount": 0,
  "ledger_account_id": 0,
  "send_sms": true
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "student_id": 0,
  "fee_bill_id": 0,
  "ledger_account_id": 0,
  "slip_no": "string",
  "inv_no": "string",
  "ps_no": "string",
  "inv_date": "2026-12-23",
  "payment_channel": "string",
  "gateway_name": "string",
  "gateway_trx_id": "string",
  "is_online": true,
  "paid_amount": "string",
  "in_words": "string",
  "payment_date": "2026-12-23",
  "status": "string",
  "received_by": "string",
  "paid_by": "string",
  "payment_note": "string",
  "send_sms": true,
  "verified_at": "2026-12-23T22:34:20Z"
}
```

**Possible errors**

- `404 Not Found` — `{"detail": "Invoice transaction not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments/{payment_id}/pos-receipt

Return compact POS thermal print receipt payload.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payment_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "institution": "string",
  "slip_no": "string",
  "date": "2026-12-23",
  "student_name": "string",
  "student_code": "string",
  "channel": "string",
  "paid_amount": 0,
  "in_words": "string",
  "received_by": "string",
  "paid_by": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Payment transaction not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments/{payment_id}/pdf

Download dual-copy Payment Slip PDF.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payment_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Payment transaction not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## HR & Payroll

### POST /api/v1/hr/employees

Create Employee

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_code` | `string | null` | Optional | - | - |
| `name` | `string` | Required | - | - |
| `designation` | `string` | Required | - | - |
| `department` | `string | null` | Optional | - | - |
| `blood_group` | `string | null` | Optional | - | - |
| `dob` | `date | null` | Optional | - | - |
| `nid` | `integer` | Required | - | - |
| `mobile` | `string` | Required | - | - |
| `email` | `string | null` | Optional | - | - |
| `photo_url` | `string | null` | Optional | - | - |
| `work_status` | `string` | Optional | "On Duty" | - |
| `base_salary` | `number | string` | Optional | "0.00" | - |
| `joining_date` | `date | null` | Optional | - | - |
| `is_active` | `boolean` | Optional | true | - |

**Request JSON example:**

```json
{
  "employee_code": "string",
  "name": "string",
  "designation": "string",
  "department": "string",
  "blood_group": "string",
  "dob": "2026-12-23",
  "nid": 0,
  "mobile": "string",
  "email": "string",
  "photo_url": "string",
  "work_status": "On Duty",
  "base_salary": "0.00",
  "joining_date": "2026-12-23",
  "is_active": true
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "employee_code": "string",
  "name": "string",
  "designation": "string",
  "department": "string",
  "blood_group": "string",
  "dob": "2026-12-23",
  "nid": 0,
  "mobile": "string",
  "email": "string",
  "photo_url": "string",
  "work_status": "On Duty",
  "base_salary": "0.00",
  "joining_date": "2026-12-23",
  "is_active": true,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/hr/employees

List Employees

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `work_status` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/hr/employees/{employee_id}

Get Employee

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "employee_code": "string",
  "name": "string",
  "designation": "string",
  "department": "string",
  "blood_group": "string",
  "dob": "2026-12-23",
  "nid": 0,
  "mobile": "string",
  "email": "string",
  "photo_url": "string",
  "work_status": "On Duty",
  "base_salary": "0.00",
  "joining_date": "2026-12-23",
  "is_active": true,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Employee not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/hr/payroll/generate

Generate monthly payroll records for one employee or all active employees.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `salary_year` | `integer` | Required | - | - |
| `salary_month` | `integer` | Required | - | - |
| `employee_id` | `integer | null` | Optional | - | - |
| `allowances` | `number | string` | Optional | "0.00" | - |
| `deductions` | `number | string` | Optional | "0.00" | - |

**Request JSON example:**

```json
{
  "salary_year": 0,
  "salary_month": 0,
  "employee_id": 0,
  "allowances": "0.00",
  "deductions": "0.00"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "No matching active employees"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/hr/payroll

List Payroll

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `salary_year` | `integer | null` | Optional | - | - |
| `salary_month` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/hr/payroll/{payroll_id}/pay

Pay a generated salary record and post an Expense entry to the Day Book.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payroll_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `ledger_account_id` | `integer` | Required | - | - |
| `payment_date` | `date | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "ledger_account_id": 0,
  "payment_date": "2026-12-23"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "employee_id": 0,
  "salary_year": 0,
  "salary_month": 0,
  "basic_salary": "string",
  "allowances": "string",
  "deductions": "string",
  "net_salary": "string",
  "status": "string",
  "payment_date": "2026-12-23",
  "voucher_ref": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Ledger account not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Health

### GET /health

Liveness check endpoint.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `500 Internal Server Error` — `Internal Server Error`

### GET /health/ready

Readiness check that verifies database connectivity.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `500 Internal Server Error` — `Internal Server Error`

## Inventory & Fixed Assets

### GET /api/v1/inventory/items

List Inventory Items

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/inventory/items

Create Inventory Item

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `sku` | `string` | Required | - | - |
| `name` | `string` | Required | - | - |
| `category` | `string` | Optional | "General" | - |
| `unit_price` | `number | string` | Required | - | - |
| `stock_quantity` | `integer` | Optional | 0 | - |
| `reorder_level` | `integer` | Optional | 10 | - |

**Request JSON example:**

```json
{
  "sku": "string",
  "name": "string",
  "category": "General",
  "unit_price": 0,
  "stock_quantity": 0,
  "reorder_level": 10
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "sku": "string",
  "name": "string",
  "category": "General",
  "unit_price": "string",
  "stock_quantity": 0,
  "reorder_level": 10,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/inventory/sales

Sell inventory (e.g., Uniform/Logo/Book), decrement stock, and post Cash Receipt to Day Book.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `item_id` | `integer` | Required | - | - |
| `student_id` | `integer | null` | Optional | - | - |
| `buyer_name` | `string` | Required | - | - |
| `quantity` | `integer` | Required | - | - |
| `ledger_account_id` | `integer` | Required | - | - |
| `day_book_head` | `string` | Optional | "Inventory Sale" | - |
| `sale_date` | `date | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "item_id": 0,
  "student_id": 0,
  "buyer_name": "string",
  "quantity": 0,
  "ledger_account_id": 0,
  "day_book_head": "Inventory Sale",
  "sale_date": "2026-12-23"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "item_id": 0,
  "student_id": 0,
  "buyer_name": "string",
  "quantity": 0,
  "unit_price": "string",
  "total_amount": "string",
  "sale_date": "2026-12-23",
  "day_book_head": "string",
  "voucher_no": "string"
}
```

**Possible errors**

- `400 Bad Request` — `{"detail": "Insufficient stock quantity"}`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Ledger account not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/assets

List Assets

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/assets

Create Asset

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `asset_code` | `string` | Required | - | - |
| `name` | `string` | Required | - | - |
| `category` | `string` | Required | - | - |
| `purchase_date` | `date | null` | Optional | - | - |
| `purchase_value` | `number | string` | Optional | "0.00" | - |
| `condition` | `string` | Optional | "Good" | - |
| `location` | `string | null` | Optional | - | - |
| `assigned_to` | `string | null` | Optional | - | - |
| `notes` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "asset_code": "string",
  "name": "string",
  "category": "string",
  "purchase_date": "2026-12-23",
  "purchase_value": "0.00",
  "condition": "Good",
  "location": "string",
  "assigned_to": "string",
  "notes": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "asset_code": "string",
  "name": "string",
  "category": "string",
  "purchase_date": "2026-12-23",
  "purchase_value": "0.00",
  "condition": "Good",
  "location": "string",
  "assigned_to": "string",
  "notes": "string",
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Mobile App API (Teacher & Student)

### GET /api/v1/mobile/teacher/dashboard

Teacher mobile app home feed: profile, self attendance today, 3-day student stats, notices.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "institution": "string",
  "teacher": "string",
  "my_attendance_today": "string",
  "previous_3_days_attendance": "string",
  "latest_notices": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/student/dashboard

Student/Guardian mobile app home feed: profile, calendar, due fees, published results, notices.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "student": "string",
  "fee_summary": "string",
  "latest_result": "string",
  "monthly_calendar": "string",
  "latest_notices": "string"
}
```

**Possible errors**

- `400 Bad Request` — `{"detail": "student_id query parameter is required"}`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Notices & SMS Services

### POST /api/v1/notices

Create Notice

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `title` | `string` | Required | - | - |
| `content` | `string` | Required | - | - |
| `target_audience` | `string` | Optional | "all" | - |
| `is_ticker` | `boolean` | Optional | true | - |
| `is_published` | `boolean` | Optional | true | - |

**Request JSON example:**

```json
{
  "title": "string",
  "content": "string",
  "target_audience": "all",
  "is_ticker": true,
  "is_published": true
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "title": "string",
  "content": "string",
  "target_audience": "all",
  "is_ticker": true,
  "is_published": true,
  "id": 0,
  "institution_id": 0,
  "published_at": "2026-12-23T22:34:20Z",
  "published_by": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/notices

List Notices

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `audience` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/notices/public/{institution_code}

Public website latest notices & ticker feed.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_code` | `string` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/sms/broadcast

Dispatch SMS broadcast to explicit mobile list or all active students in a class.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `mobiles` | `array[string] | null` | Optional | - | - |
| `class_id` | `integer | null` | Optional | - | - |
| `message_text` | `string` | Required | - | - |
| `category` | `string` | Optional | "broadcast" | - |

**Request JSON example:**

```json
{
  "mobiles": [],
  "class_id": 0,
  "message_text": "string",
  "category": "broadcast"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `400 Bad Request` — `{"detail": "No recipient mobiles provided"}`
- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/sms/logs

List Sms Logs

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `500 Internal Server Error` — `Internal Server Error`

## Official Documents & PDF Rendering

### POST /api/v1/documents/certificates

Issue a Transfer Certificate (TC), Testimonial, or Prottoyon Potro record.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |
| `certificate_type` | `string` | Required | - | - |
| `issue_date` | `date | null` | Optional | - | - |
| `ssc_board` | `string | null` | Optional | - | - |
| `ssc_center` | `string | null` | Optional | - | - |
| `ssc_roll` | `string | null` | Optional | - | - |
| `ssc_reg_no` | `string | null` | Optional | - | - |
| `ssc_session` | `string | null` | Optional | - | - |
| `ssc_gpa` | `string | null` | Optional | - | - |
| `leaving_reason` | `string | null` | Optional | - | - |
| `conduct_remark` | `string | null` | Optional | "Good moral character" | - |
| `body_text` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "student_id": 0,
  "certificate_type": "string",
  "issue_date": "2026-12-23",
  "ssc_board": "string",
  "ssc_center": "string",
  "ssc_roll": "string",
  "ssc_reg_no": "string",
  "ssc_session": "string",
  "ssc_gpa": "string",
  "leaving_reason": "string",
  "conduct_remark": "Good moral character",
  "body_text": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "student_id": 0,
  "certificate_type": "string",
  "issue_date": "2026-12-23",
  "ssc_board": "string",
  "ssc_center": "string",
  "ssc_roll": "string",
  "ssc_reg_no": "string",
  "ssc_session": "string",
  "ssc_gpa": "string",
  "leaving_reason": "string",
  "conduct_remark": "Good moral character",
  "body_text": "string",
  "id": 0,
  "institution_id": 0,
  "serial_no": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/certificates

List Certificates

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer | null` | Optional | - | - |
| `certificate_type` | `string | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/certificates/{cert_id}/pdf

Render Transfer Certificate, Testimonial, or Prottoyon Potro PDF.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `cert_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Certificate not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/exams/{exam_id}/admit-card/{student_id}/pdf

Generate automated Admit Card PDF for a student in an exam.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Exam or student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/exams/{exam_id}/seat-plan/{class_id}/pdf

Generate 4-up Seat Plan Token PDF for all active students in a class.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `class_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Exam or class not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/students/{student_id}/id-card/pdf

Generate Student ID Card PDF.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/employees/{employee_id}/id-card/pdf

Generate Employee ID Card PDF.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Employee not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/exams/{exam_id}/report-card/{student_id}/pdf

Generate Academic Transcript / Marksheet PDF from published ResultSnapshot.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Published result snapshot not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/exams/{exam_id}/tabulation-sheet/{class_id}/pdf

Generate Landscape Tabulation Sheet PDF for a published class exam.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `class_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Exam or class not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Supplementary Operations

### GET /api/v1/auth/users/{user_id}

Get User

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `user_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "institution_id": 0,
  "username": "string",
  "email": "string",
  "full_name": "string",
  "role": "string",
  "phone": "string",
  "is_active": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "User not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions

List Institutions

**Authentication**

- Bearer JWT required. Allowed roles: `super_admin`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "name": "string",
    "code": "string",
    "is_active": true
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/hr/employees/{employee_id}

Patch Employee

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Employee not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/accounts/vouchers

List Vouchers

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `limit` | `integer` | Optional | 50 | - |
| `offset` | `integer` | Optional | 0 | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "items": [],
  "total": 0,
  "limit": 0,
  "offset": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/inventory/sales

List Inventory Sales

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `limit` | `integer` | Optional | 50 | - |
| `offset` | `integer` | Optional | 0 | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "items": [],
  "total": 0,
  "limit": 0,
  "offset": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/uploads

Store an image/file and return a URL suitable for photo/logo/banner fields.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `multipart/form-data`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `file` | `binary` | Required | - | - |

**Request example:**

```
file: <binary>
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "url": "string",
  "filename": "string",
  "content_type": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/dashboard/admin

Admin Dashboard

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "total_students": 0,
  "today_attendance": 0,
  "today_fee_collection": 0,
  "total_due": 0,
  "published_notices": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/audit-logs

List Audit Logs

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal, accountant, teacher`.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `action` | `string | null` | Optional | - | - |
| `limit` | `integer` | Optional | 100 | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/settings

Get Settings

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "sms_config": {},
  "payment_config": {},
  "grading_scale": {},
  "weekly_off": [],
  "auto_sms": {},
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/settings

Update Settings

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `sms_config` | `object | null` | Optional | - | - |
| `payment_config` | `object | null` | Optional | - | - |
| `grading_scale` | `object | null` | Optional | - | - |
| `weekly_off` | `array[string] | null` | Optional | - | - |
| `auto_sms` | `object | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "sms_config": {},
  "payment_config": {},
  "grading_scale": {},
  "weekly_off": [],
  "auto_sms": {}
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "sms_config": {},
  "payment_config": {},
  "grading_scale": {},
  "weekly_off": [],
  "auto_sms": {},
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/forgot-password

Forgot Password

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `username` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "username": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/auth/reset-password

Reset Password

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `username` | `string` | Required | - | - |
| `otp` | `string` | Required | - | - |
| `new_password` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "username": "string",
  "otp": "string",
  "new_password": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `400 Bad Request` — `{"detail": "Invalid or expired OTP"}`
- `404 Not Found` — `{"detail": "User not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/academic/years/{object_id}

Patch Year

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `object_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "AcademicYear not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/years/{year_id}/set-current

Set Current Year

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `year_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "is_current": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "AcademicYear not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/academic/{resource}/{object_id}

Patch Academic Taxonomy

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `resource` | `string` | Required | - | - |
| `object_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Resource not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/academic/routines/{object_id}

Patch Routine

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `object_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "ClassRoutine not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### DELETE /api/v1/academic/routines/{object_id}

Delete Routine

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `object_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "ClassRoutine not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/academic/calendar-events/{object_id}

Patch Event

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `object_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "AcademicCalendarEvent not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### DELETE /api/v1/academic/calendar-events/{object_id}

Delete Event

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `object_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "AcademicCalendarEvent not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/admissions/{application_id}

Get Admission

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `application_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "application_no": "string",
  "status": "string",
  "student_name": "string",
  "mobile": "string",
  "remarks": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "AdmissionApplication not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/admissions/{application_id}

Patch Admission

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `application_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "AdmissionApplication not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/public/{institution_code}/admissions

Public Admission

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_code` | `string` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "application_no": "string"
}
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/students

Get Student Attendance

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Required | - | - |
| `section_id` | `integer | null` | Optional | - | - |
| `date` | `date-time | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "student_id": 0,
    "status": "string",
    "attendance_date": "2026-12-23"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/students/{student_id}/report

Attendance Report

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `start` | `date-time` | Required | - | - |
| `end` | `date-time` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "student_id": 0,
  "total": 0,
  "present": 0,
  "absent": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "<Resource> not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/employees/me

My Attendance

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "attendance_date": "2026-12-23",
    "status": "string",
    "in_time": "string",
    "out_time": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Employee profile not linked"}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/attendance/employees/{object_id}

Patch Employee Attendance

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `object_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "EmployeeAttendance not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/leaves/{leave_id}/cancel

Cancel Leave

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `leave_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "LeaveApplication not found"}`
- `409 Conflict` — `{"detail": "Only pending leave can be cancelled"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/exams/{exam_id}

Patch Exam

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Exam not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/exams/schedules/{schedule_id}

Patch Schedule

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `schedule_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "ExamSchedule not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### DELETE /api/v1/exams/schedules/{schedule_id}

Delete Schedule

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `schedule_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "ExamSchedule not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams/{exam_id}/marks

Get Marks

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |
| `subject_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "student_id": 0,
    "subject_id": 0,
    "total_obtained": "string",
    "is_absent": true
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Exam not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams/grading-scales

Get Grading Scales

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/exams/grading-scales

Create Grading Scale

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `scale` | `object` | Required | - | - |
| `is_active` | `boolean` | Optional | true | - |

**Request JSON example:**

```json
{
  "name": "string",
  "scale": {},
  "is_active": true
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "name": "string",
  "scale": {},
  "is_active": true,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/exams/grading-scales/{scale_id}

Patch Grading Scale

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `scale_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "name": "string",
  "scale": {},
  "is_active": true,
  "id": 0,
  "institution_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "GradingScale not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/exams/{exam_id}/unpublish

Unpublish Exam

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "is_published": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Exam not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments

List Payments

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `status_filter` | `string | null` | Optional | - | - |
| `limit` | `integer` | Optional | 50 | - |
| `offset` | `integer` | Optional | 0 | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "items": [],
  "total": 0,
  "limit": 0,
  "offset": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments/{payment_id}

Get Payment

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payment_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "student_id": 0,
  "fee_bill_id": 0,
  "paid_amount": 0,
  "status": "string",
  "slip_no": "string",
  "gateway_trx_id": "string",
  "payment_date": "2026-12-23"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "PaymentTransaction not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/payments/{payment_id}/cancel

Cancel Payment

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payment_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "PaymentTransaction not found"}`
- `409 Conflict` — `{"detail": "Payment already cancelled"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/fees/bills/{bill_id}

Get Bill

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `bill_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "student_id": 0,
  "fee_amount": 0,
  "paid_amount": 0,
  "due_amount": 0,
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "StudentFeeBill not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/fees/bills/{bill_id}/cancel

Cancel Bill

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `bill_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "StudentFeeBill not found"}`
- `409 Conflict` — `{"detail": "Paid bill cannot be cancelled"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/fees/heads/{head_id}

Get Fee Head

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `head_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string",
  "code": "string",
  "default_amount": "string",
  "is_monthly": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "FeeHead not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/fees/heads/{head_id}

Patch Fee Head

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `head_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "FeeHead not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments/online/{inv_no}/status

Online Status

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `inv_no` | `string` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "inv_no": "string",
  "status": "string",
  "gateway_trx_id": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Payment not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments/online/success

Online Success

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `inv_no` | `string` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `307 Temporary Redirect`

Redirects to `/payments?inv_no=<inv_no>&status=success`.

**Possible errors**

- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments/online/fail

Online Fail

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `inv_no` | `string` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `307 Temporary Redirect`

Redirects to `/payments?inv_no=<inv_no>&status=failed`.

**Possible errors**

- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/payments/online/cancel

Online Cancel

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `inv_no` | `string` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `307 Temporary Redirect`

Redirects to `/payments?inv_no=<inv_no>&status=cancelled`.

**Possible errors**

- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/accounts/vouchers/{voucher_id}

Get Voucher

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `voucher_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "voucher_no": "string",
  "entry_date": "2026-12-23",
  "entry_type": "string",
  "description": "string",
  "debit_amount": "string",
  "credit_amount": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "DayBookEntry not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/accounts/vouchers/{voucher_id}/cancel

Cancel Voucher

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `voucher_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "entry_type": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "DayBookEntry not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/accounts/ledger-accounts/{account_id}

Get Ledger Account

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `account_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string",
  "account_type": "string",
  "current_balance": 0,
  "is_active": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "LedgerAccount not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/accounts/ledger-accounts/{account_id}

Patch Ledger Account

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `account_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "LedgerAccount not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/accounts/ledger-accounts/{account_id}/statement

Ledger Statement

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `account_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "entry_date": "2026-12-23",
    "voucher_no": "string",
    "debit_amount": "string",
    "credit_amount": "string",
    "description": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "LedgerAccount not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/hr/payroll/{payroll_id}

Get Payroll

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payroll_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "employee_id": 0,
  "salary_year": 0,
  "salary_month": 0,
  "basic_salary": 0,
  "allowances": 0,
  "deductions": 0,
  "net_salary": 0,
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "PayrollRecord not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/hr/payroll/{payroll_id}

Patch Payroll

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payroll_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "net_salary": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "PayrollRecord not found"}`
- `409 Conflict` — `{"detail": "Paid payroll cannot be edited"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/hr/payroll/{payroll_id}/payslip/pdf

Payroll Payslip

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `payroll_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "PayrollRecord not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/inventory/items/{item_id}

Get Inventory Item

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `item_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "sku": "string",
  "name": "string",
  "stock_quantity": 0,
  "reorder_level": 0,
  "unit_price": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "InventoryItem not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/inventory/items/{item_id}

Patch Inventory Item

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `item_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "InventoryItem not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/inventory/items/{item_id}/stock-in

Stock In

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `item_id` | `integer` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `quantity` | `integer` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "stock_quantity": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "InventoryItem not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/inventory/sales/{sale_id}

Get Inventory Sale

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `sale_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "item_id": 0,
  "buyer_name": "string",
  "quantity": 0,
  "total_amount": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "InventorySale not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/notices/{notice_id}

Get Notice

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `notice_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "title": "string",
  "content": "string",
  "is_published": true,
  "target_audience": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Notice not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/notices/{notice_id}

Patch Notice

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `notice_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Notice not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/sms/balance

Sms Balance

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "balance": 0,
  "currency": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/institutions/{institution_id}

Patch Institution

**Authentication**

- Bearer JWT required. Allowed roles: `super_admin`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/mobile/devices

Register Device

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `token` | `string` | Required | - | - |
| `platform` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "token": "string",
  "platform": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "token": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/student/routine

Mobile Student Routine

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "day_of_week": "string",
    "period_no": 0,
    "start_time": "string",
    "end_time": "string",
    "subject_id": 0
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student profile not linked"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/student/attendance

Mobile Student Attendance

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "attendance_date": "2026-12-23",
    "status": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student profile not linked"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/student/results

Mobile Student Results

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "exam_id": 0,
    "gpa": 0,
    "letter_grade": "string",
    "is_passed": true
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student profile not linked"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/student/fees

Mobile Student Fees

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "billing_label": "string",
    "due_amount": 0,
    "status": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student profile not linked"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/student/notices

Mobile Student Notices

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "title": "string",
    "content": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/teacher/classes

Mobile Teacher Classes

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "class_id": 0,
    "section_id": 0,
    "day_of_week": "string",
    "subject_id": 0
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Employee profile not linked"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/teacher/routine

Mobile Teacher Routine

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "class_id": 0,
    "section_id": 0,
    "day_of_week": "string",
    "subject_id": 0
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/mobile/app-version

Mobile App Version

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "latest_version": "string",
  "minimum_version": "string",
  "force_update": true
}
```

**Possible errors**

- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/mobile/me

Mobile Update Me

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `phone` | `string` | Optional | - | - |
| `full_name` | `string` | Optional | - | - |
| `email` | `string` | Optional | - | - |

**Request JSON example:**

```json
{
  "phone": "string",
  "full_name": "string",
  "email": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "full_name": "string",
  "phone": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/routines/teacher/{employee_id}

Teacher Routine

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "day_of_week": "string",
    "period_no": 0,
    "class_id": 0,
    "subject_id": 0,
    "start_time": "string",
    "end_time": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "<Resource> not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/academic/auto-promote/batches

Promotion Batches

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "source_class_id": 0,
    "target_class_id": 0,
    "rolled_back": true
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/academic/auto-promote/{batch_id}/rollback

Rollback Promotion

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `batch_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "rolled_back": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "PromotionBatch not found"}`
- `409 Conflict` — `{"detail": "Batch already rolled back"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/students/{student_id}/guardians

Get Guardians

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "guardian_user_id": 0,
    "relationship": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/students/{student_id}/guardians

Add Guardian

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `guardian_user_id` | `integer` | Required | - | - |
| `relationship` | `string` | Optional | "Guardian" | - |

**Request JSON example:**

```json
{
  "guardian_user_id": 0,
  "relationship": "Guardian"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "guardian_user_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/students/{student_id}/transfer

Transfer Student

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Optional | - | - |
| `section_id` | `integer` | Optional | - | - |
| `academic_year_id` | `integer` | Optional | - | - |
| `is_active` | `boolean` | Optional | - | - |

**Request JSON example:**

```json
{
  "class_id": 0,
  "section_id": 0,
  "academic_year_id": 0,
  "is_active": true
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "class_id": 0,
  "section_id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/students/import

Import Students

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `multipart/form-data`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `file` | `binary` | Required | - | - |

**Request example:**

```
file: <binary>
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "created": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/students/export

Export Students

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/leaves/{leave_id}

Get Leave

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `leave_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "employee_id": 0,
  "leave_type": "string",
  "leave_from": "string",
  "leave_to": "string",
  "leave_days": "string",
  "status": "string",
  "reason": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "LeaveApplication not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/leaves/balance

Leave Balance

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `employee_id` | `integer` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "employee_id": 0,
  "annual_allowance": 0,
  "used": 0,
  "remaining": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/attendance/employees/holidays

Get Holidays

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "holiday_date": "2026-12-23",
    "name": "string",
    "is_weekly_off": true
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/attendance/employees/holidays

Create Holiday

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `holiday_date` | `date-time` | Required | - | - |
| `name` | `string` | Required | - | - |
| `is_weekly_off` | `boolean` | Optional | false | - |

**Request JSON example:**

```json
{
  "holiday_date": "2026-12-23T22:34:20Z",
  "name": "string",
  "is_weekly_off": false
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "holiday_date": "2026-12-23",
  "name": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/exams/{exam_id}/results/{student_id}

Get Exam Result

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "exam_id": 0,
  "student_id": 0,
  "gpa": 0,
  "letter_grade": "string",
  "is_passed": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Result not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/students/{student_id}/results

Get Student Results

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "exam_id": 0,
    "gpa": 0,
    "letter_grade": "string",
    "is_passed": true
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/fees/reports/due-list

Due List

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |
| `month` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "student_id": 0,
    "billing_label": "string",
    "due_amount": 0
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/students/{student_id}/fee-statement

Fee Statement

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `student_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "billing_label": "string",
    "fee_amount": 0,
    "paid_amount": 0,
    "due_amount": 0,
    "status": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Student not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/fees/structures

Get Fee Structures

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer | null` | Optional | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "class_id": 0,
    "fee_head_id": 0,
    "amount": 0,
    "billing_month": 0
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/fees/structures

Create Fee Structure

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `billing_month` | `integer` | Optional | - | - |
| `class_id` | `integer` | Required | - | - |
| `fee_head_id` | `integer` | Required | - | - |
| `amount` | `number` | Required | - | - |

**Request JSON example:**

```json
{
  "billing_month": 0,
  "class_id": 0,
  "fee_head_id": 0,
  "amount": 0
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "amount": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/accounts/summary

Account Summary

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "income": 0,
  "expense": 0,
  "trial_balance": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/accounts/day-book/close

Close Day Book

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `entry_date` | `date` | Optional | - | - |

**Request JSON example:**

```json
{
  "entry_date": "2026-12-23"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string",
  "date": "2026-12-23"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/accounts/day-book/pdf

Day Book Pdf

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/hr/designations

Get Designations

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "name": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/hr/designations

Create Designation

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "name": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/hr/departments

Get Departments

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "name": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/hr/departments

Create Department

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "name": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/inventory/items/low-stock

Low Stock

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "name": "string",
    "stock_quantity": 0,
    "reorder_level": 0
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/inventory/sales/{sale_id}/return

Return Sale

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `sale_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "status": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "InventorySale not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/assets/{asset_id}

Get Asset

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `asset_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "asset_code": "string",
  "name": "string",
  "condition": "string",
  "location": "string",
  "assigned_to": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "AssetItem not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/assets/{asset_id}

Patch Asset

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `asset_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

Arbitrary JSON object. The backend accepts object fields supported by the target resource.

**Request JSON example:**

```json
{}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "AssetItem not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/sms/templates

Get Sms Templates

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "name": "string",
    "message_text": "string",
    "category": "string"
  }
]
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/sms/templates

Create Sms Template

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `message_text` | `string` | Required | - | - |
| `category` | `string` | Optional | "general" | - |

**Request JSON example:**

```json
{
  "name": "string",
  "message_text": "string",
  "category": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/sms/delivery-callback

Sms Delivery Callback

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `status` | `string` | Required | - | - |
| `sms_log_id` | `integer` | Required | - | - |

**Request JSON example:**

```json
{
  "status": "string",
  "sms_log_id": 0
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "status": "string"
}
```

**Possible errors**

- `404 Not Found` — `{"detail": "SMS log not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/exams/{exam_id}/admit-card/class/{class_id}/pdf

Bulk Admit Cards

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `class_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Exam not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/exams/{exam_id}/report-card/class/{class_id}/pdf

Bulk Report Cards

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |
| `class_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Exam not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/documents/students/id-cards/pdf

Bulk Id Cards

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `class_id` | `integer` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### PATCH /api/v1/documents/certificates/{certificate_id}

Patch Certificate

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `certificate_id` | `integer` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `body_text` | `string` | Optional | - | - |
| `conduct_remark` | `string` | Optional | - | - |
| `leaving_reason` | `string` | Optional | - | - |
| `is_void` | `boolean` | Optional | - | - |

**Request JSON example:**

```json
{
  "body_text": "string",
  "conduct_remark": "string",
  "leaving_reason": "string",
  "is_void": true
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "is_void": true
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "CertificateRecord not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions/public/{institution_code}/teachers

Public Teachers

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_code` | `string` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "name": "string",
    "designation": "string",
    "department": "string",
    "photo_url": "string"
  }
]
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions/public/{institution_code}/gallery

Public Gallery

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_code` | `string` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "gallery": "string"
}
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions/public/{institution_code}/routine

Public Routine

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_code` | `string` | Required | - | - |

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "id": 0,
    "class_id": 0,
    "day_of_week": "string",
    "period_no": 0,
    "subject_id": 0
  }
]
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions/public/{institution_code}/results

Public Results

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_code` | `string` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `exam_id` | `integer` | Required | - | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
[
  {
    "student_id": 0,
    "gpa": 0,
    "letter_grade": "string",
    "is_passed": true
  }
]
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### POST /api/v1/institutions/public/{institution_code}/contact

Public Contact

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `institution_code` | `string` | Required | - | - |

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `email` | `string` | Optional | - | - |
| `phone` | `string` | Optional | - | - |
| `message` | `string` | Required | - | - |

**Request JSON example:**

```json
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "message": "string"
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "message": "string"
}
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

## Website CMS & Multi-Institution

### POST /api/v1/institutions

Register a new tenant institution.

**Authentication**

- Bearer JWT required. Allowed roles: `admin`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string` | Required | - | - |
| `short_name` | `string | null` | Optional | - | - |
| `code` | `string` | Required | - | - |
| `eiin` | `string | null` | Optional | - | - |
| `estd_year` | `integer | null` | Optional | - | - |
| `address` | `string | null` | Optional | - | - |
| `email` | `string | null` | Optional | - | - |
| `phone` | `string | null` | Optional | - | - |
| `website_url` | `string | null` | Optional | - | - |
| `google_play_url` | `string | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "name": "string",
  "short_name": "string",
  "code": "string",
  "eiin": "string",
  "estd_year": 0,
  "address": "string",
  "email": "string",
  "phone": "string",
  "website_url": "string",
  "google_play_url": "string"
}
```

**Response**

**Status:** `201 Created`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string",
  "short_name": "string",
  "code": "string",
  "eiin": "string",
  "estd_year": 0,
  "address": "string",
  "email": "string",
  "phone": "string",
  "website_url": "string",
  "google_play_url": "string",
  "logo_url": "string",
  "crest_watermark_url": "string",
  "hero_banners": [],
  "chairman_speech": "string",
  "director_speech": "string",
  "principal_speech": "string",
  "campus_video_url": "string",
  "photo_galleries": [],
  "visitor_today": 0,
  "visitor_weekly": 0,
  "visitor_monthly": 0,
  "visitor_total": 0,
  "is_active": true,
  "created_at": "2026-12-23T22:34:20Z"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `409 Conflict` — `{"detail": "Institution code already exists"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions/public/{code}

Public institutional website CMS payload with visitor counter tracking.

**Authentication**

- Public endpoint. No JWT required.

**Path parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `code` | `string` | Required | - | - |

**Query parameters**

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `track_visit` | `boolean` | Optional | true | - |

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string",
  "short_name": "string",
  "code": "string",
  "eiin": "string",
  "estd_year": 0,
  "address": "string",
  "email": "string",
  "phone": "string",
  "website_url": "string",
  "google_play_url": "string",
  "logo_url": "string",
  "crest_watermark_url": "string",
  "hero_banners": [],
  "chairman_speech": "string",
  "director_speech": "string",
  "principal_speech": "string",
  "campus_video_url": "string",
  "photo_galleries": [],
  "visitor_today": 0,
  "visitor_weekly": 0,
  "visitor_monthly": 0,
  "visitor_total": 0,
  "is_active": true,
  "created_at": "2026-12-23T22:34:20Z"
}
```

**Possible errors**

- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions/current

Get the authenticated user's institution profile & CMS settings.

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string",
  "short_name": "string",
  "code": "string",
  "eiin": "string",
  "estd_year": 0,
  "address": "string",
  "email": "string",
  "phone": "string",
  "website_url": "string",
  "google_play_url": "string",
  "logo_url": "string",
  "crest_watermark_url": "string",
  "hero_banners": [],
  "chairman_speech": "string",
  "director_speech": "string",
  "principal_speech": "string",
  "campus_video_url": "string",
  "photo_galleries": [],
  "visitor_today": 0,
  "visitor_weekly": 0,
  "visitor_monthly": 0,
  "visitor_total": 0,
  "is_active": true,
  "created_at": "2026-12-23T22:34:20Z"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Institution not found"}`
- `500 Internal Server Error` — `Internal Server Error`

### PUT /api/v1/institutions/current/cms

Update hero banners, chairman/director/principal speeches, video, galleries, and metadata.

**Authentication**

- Bearer JWT required. Allowed roles: `admin, principal`.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

**Content-Type:** `application/json`

| Field | Type | Requirement | Default | Allowed values |
|---|---|---|---|---|
| `name` | `string | null` | Optional | - | - |
| `short_name` | `string | null` | Optional | - | - |
| `eiin` | `string | null` | Optional | - | - |
| `estd_year` | `integer | null` | Optional | - | - |
| `address` | `string | null` | Optional | - | - |
| `email` | `string | null` | Optional | - | - |
| `phone` | `string | null` | Optional | - | - |
| `website_url` | `string | null` | Optional | - | - |
| `google_play_url` | `string | null` | Optional | - | - |
| `logo_url` | `string | null` | Optional | - | - |
| `crest_watermark_url` | `string | null` | Optional | - | - |
| `hero_banners` | `array[object] | null` | Optional | - | - |
| `chairman_speech` | `string | null` | Optional | - | - |
| `director_speech` | `string | null` | Optional | - | - |
| `principal_speech` | `string | null` | Optional | - | - |
| `campus_video_url` | `string | null` | Optional | - | - |
| `photo_galleries` | `array[object] | null` | Optional | - | - |

**Request JSON example:**

```json
{
  "name": "string",
  "short_name": "string",
  "eiin": "string",
  "estd_year": 0,
  "address": "string",
  "email": "string",
  "phone": "string",
  "website_url": "string",
  "google_play_url": "string",
  "logo_url": "string",
  "crest_watermark_url": "string",
  "hero_banners": [],
  "chairman_speech": "string",
  "director_speech": "string",
  "principal_speech": "string",
  "campus_video_url": "string",
  "photo_galleries": []
}
```

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "id": 0,
  "name": "string",
  "short_name": "string",
  "code": "string",
  "eiin": "string",
  "estd_year": 0,
  "address": "string",
  "email": "string",
  "phone": "string",
  "website_url": "string",
  "google_play_url": "string",
  "logo_url": "string",
  "crest_watermark_url": "string",
  "hero_banners": [],
  "chairman_speech": "string",
  "director_speech": "string",
  "principal_speech": "string",
  "campus_video_url": "string",
  "photo_galleries": [],
  "visitor_today": 0,
  "visitor_weekly": 0,
  "visitor_monthly": 0,
  "visitor_total": 0,
  "is_active": true,
  "created_at": "2026-12-23T22:34:20Z"
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `403 Forbidden` — `{"detail": "Role '<role>' is not permitted for this operation"}`
- `404 Not Found` — `{"detail": "Institution not found"}`
- `422 Validation Error` — `{"detail":[{"type":"missing","loc":["body","field"],"msg":"Field required","input":{}}]}`
- `500 Internal Server Error` — `Internal Server Error`

### GET /api/v1/institutions/current/analytics

Return website visitor counters (Today, Weekly, Monthly, Total).

**Authentication**

- Bearer JWT required. Any authenticated role is accepted.

**Path parameters**

- None.

**Query parameters**

- None.

**Request body**

- No request body.

**Response**

**Status:** `200 OK`

**Content-Type:** `application/json`

```json
{
  "institution": "string",
  "today": "string",
  "weekly": "string",
  "monthly": "string",
  "total": 0
}
```

**Possible errors**

- `401 Unauthorized` — `{"detail": "Could not validate credentials"}`
- `404 Not Found` — `{"detail": "Institution not found"}`
- `500 Internal Server Error` — `Internal Server Error`
