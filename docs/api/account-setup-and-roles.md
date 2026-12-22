# Account setup and sign-in API

Base path: `/api/v1`

## Check first-run setup

`GET /setup/status`

Returns `setup_required: true` until the first System Administrator account has been created.

## Create the school and first administrator

`POST /setup/initial`

This endpoint is available only before the first System Administrator exists. It creates the school and first administrator in one database transaction.

```json
{
  "school": {
    "name": "Actual school name",
    "latitude": 0,
    "longitude": 0,
    "operating_radius_km": 0
  },
  "administrator": {
    "full_name": "Administrator name",
    "email": "admin@school.example",
    "password": "Choose-a-strong-password"
  }
}
```

The numeric values above are placeholders only and are not valid school coordinates or an operating radius. Replace them with the actual school's latitude, longitude and positive operating radius measured for that school. The password must contain at least 10 characters.

## Sign in

`POST /auth/login`

```json
{
  "email": "user@school.example",
  "password": "the-account-password"
}
```

All four configured roles can sign in when their account is active:
- System Administrator
- Transport Administrator
- Driver
- Parent/Guardian

A Parent/Guardian account must be linked to an existing Guardian record in the same school.

## Create an account

`POST /setup/users`

Requires a bearer token for a System Administrator. Accounts are created for the administrator's school.

Transport Administrator:

```json
{
  "full_name": "Transport administrator",
  "email": "transport@school.example",
  "password": "Choose-a-strong-password",
  "role": "Transport Administrator"
}
```

Driver (driver profile is created in the same transaction):

```json
{
  "full_name": "Driver name",
  "email": "driver@school.example",
  "password": "Choose-a-strong-password",
  "role": "Driver",
  "licence_number": "Actual licence number",
  "licence_expiry": "2027-12-31",
  "verification_status": "pending"
}
```

Parent/Guardian (link to an existing Guardian record in the same school):

```json
{
  "full_name": "Guardian name",
  "email": "guardian@school.example",
  "password": "Choose-a-strong-password",
  "role": "Parent/Guardian",
  "guardian_id": 123
}
```

The guardian must already be linked to their student or students through the student-guardian relationship. The API does not invent family links.

## Parent/Guardian linked students

`GET /guardian/me/students`

Requires a Parent/Guardian bearer token. Returns only the students linked to the authenticated Guardian profile, including available pickup-point information.

## Security notes

- Passwords are stored as bcrypt hashes.
- Password hashes are never returned.
- Account creation is not public.
- A Guardian account cannot be created without linking an existing same-school Guardian record.
- School and family boundaries are enforced by the API.
