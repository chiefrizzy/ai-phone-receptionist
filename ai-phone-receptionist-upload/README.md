# AI Phone Receptionist

Phone-first receptionist dashboard for a local website design business. The MVP uses mock integrations so you can test the flow before connecting Vapi, Twilio, Google Calendar, or a real database.

## What It Does

- Captures inbound calls through a Vapi-style webhook.
- Creates or matches leads by phone number.
- Saves call transcripts and summaries.
- Extracts qualification fields.
- Gives broad pricing ranges in the receptionist script.
- Books mock Google Calendar appointments.
- Generates SMS/email follow-up drafts.
- Requires approval before written follow-ups are sent.
- Honors Do Not Contact requests.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Get a Permanent Free URL

Temporary tunnel URLs change. For a stable webhook URL, deploy this app to Render's free web service tier.

1. Push this project to GitHub.
2. Go to `https://render.com`.
3. Choose **New > Web Service**.
4. Connect the GitHub repo.
5. Render will detect `render.yaml`.
6. Deploy the service.
7. Use this Vapi webhook URL:

```text
https://YOUR-RENDER-SERVICE.onrender.com/api/vapi/webhook
```

Render free services can sleep and local files can be reset on restarts. That is fine for testing a permanent URL, but the next production step is replacing the local `.data` file with Supabase/Postgres.

## Mock Endpoints

- `GET /api/dashboard` returns all receptionist dashboard data.
- `GET /api/vapi/webhook` returns the mock receptionist prompt and tool definitions.
- `POST /api/vapi/webhook` accepts Vapi-style call events and tool calls.
- `GET /api/calendar/availability` returns mock Google Calendar availability.
- `POST /api/simulate-call` creates sample calls for UI testing.

Example simulation:

```bash
curl -X POST http://localhost:3000/api/simulate-call \
  -H "Content-Type: application/json" \
  -d '{"scenario":"redesign_booking"}'
```

Available scenarios:

- `redesign_booking`
- `pricing_only`
- `remove_me`

## Next Integrations

1. Replace `lib/mock-db.ts` with Supabase/Postgres persistence.
2. Connect the Vapi assistant to `POST /api/vapi/webhook`.
3. Route a Twilio phone number into Vapi.
4. Replace `lib/mock-calendar.ts` with Google Calendar API availability and event creation.
5. Add a real SMS/email provider for approved follow-ups.
