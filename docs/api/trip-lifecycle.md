# Trip lifecycle and safety API

Base path: `/api/v1`. All endpoints below require a bearer token.

## Lifecycle

The supported trip states are:

- `scheduled` → `in_progress` → `completed`
- `scheduled` → `cancelled`

Completed and cancelled trips are terminal. A manager may cancel only a scheduled trip. A driver may start, record stops and complete only a trip assigned to their driver profile.

## Driver safety declaration

`POST /trips/:tripId/safety-check`

Driver request:

```json
{
  "inspection_recorded": true
}
```

The driver declaration records the authenticated driver, declaration time, licence validity for the service date and the inspection result. A driver declaration does not count as administrator confirmation and does not make the trip startable.

## Transport administrator confirmation

`PATCH /trips/:tripId/safety-check/confirm`

Requires a System Administrator or Transport Administrator for the trip's school. No request body is required.

The server checks that:
- The trip is still scheduled.
- A driver declaration exists.
- The inspection is recorded as complete.
- The driver account is active, the driver profile is verified and the licence is valid for the trip date.
- The assigned vehicle is active.

The authenticated manager and confirmation timestamp are recorded separately from the driver's declaration.

## Start trip

`PATCH /trips/:tripId/start`

Only the assigned driver may start. The server rechecks the manager-confirmed safety record, licence, driver account and vehicle status.

## Record student stop outcomes

`POST /trips/:tripId/stops`

Example request:

```json
{
  "student_id": 123,
  "status": "picked_up",
  "device_time": "2026-12-18T06:30:00.000Z"
}
```

AM trips accept `picked_up` or `absent`; PM trips accept `dropped_off` or `absent`. An absence requires a non-empty reason. A student must belong to the trip's route and may have only one stop outcome for that trip. The API records both device time and server receipt time.

## Complete trip

`PATCH /trips/:tripId/complete`

Only the assigned driver may complete an in-progress trip. Every student assigned to the route must have the appropriate outcome:
- AM: `picked_up` or `absent`.
- PM: `dropped_off` or `absent`.

If any student remains unaccounted for, the API returns HTTP 409 and the student IDs; the trip remains in progress.

## Cancel trip

`PATCH /trips/:tripId/cancel`

Requires a school-scoped transport manager. Only scheduled trips can be cancelled. In-progress, completed and already-cancelled trips cannot be cancelled again.

## Important limitation

The API records an inspection declaration and manager confirmation. It does not electronically inspect a vehicle, measure driver sobriety, validate a physical licence document, or provide an independent roadworthiness assessment. Those checks remain operational responsibilities and must not be represented as automated integrations.


## Incidents

- `POST /trips/:tripId/incidents`: only the assigned driver may report an incident while the trip is in progress. The persisted incident includes the trip ID, reporting user ID and report timestamp.
- `GET /trips/:tripId/incidents`: returns incident records only to users authorised to access that trip.
- `PATCH /trips/:tripId/incidents/:incidentId`: only a school-scoped transport manager may update an incident. Resolving requires a non-empty outcome and records the resolving manager and timestamp. Reopening clears the previous resolution actor/time and outcome.
- `GET /reports/incidents`: management reporting endpoint with date and state filters; it is the central incident report and should not be duplicated in the trip-specific API.
- An in-progress trip cannot be completed while it has open incidents. The completion response identifies the unresolved incident IDs.


## Driver trip detail response

`GET /trips/:tripId` returns the authorised trip, route, plan direction, safety check, assigned route stops, recorded stop events and trip incidents. Drivers receive this response only for trips assigned to their linked driver profile.

The driver web workflow uses the returned `routeStops` and `stopEvents` to show each assigned student by real student ID and the recorded outcome. It does not invent student names or pickup locations.

## Driver stop, incident and completion actions

- `POST /trips/:tripId/stops`: AM trips record `picked_up` or `absent`; PM trips record `dropped_off` or `absent`. Absence requires a reason.
- `POST /trips/:tripId/incidents`: an assigned driver reports an incident while the trip is in progress.
- `PATCH /trips/:tripId/complete`: completion is accepted only when all assigned students have the correct outcome and no incident remains open. The API returns HTTP 409 with the outstanding student or incident IDs when reconciliation is incomplete.

The browser shows server responses and does not mark an action complete until the API confirms it.
