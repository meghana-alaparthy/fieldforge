# FieldForge

A serverless-style field portal I built to handle job requests from the field end to end. I kept running into the same shape of problem: someone on site files a request, it needs a sensible plan before anyone drives out, and nobody can see where it is in the queue. So I made one small system that does all three — intake, a drafted plan, and a visible pipeline — with no cloud account needed to run it.

## What it does

- Submit a field request: title, site, category (inspection, repair, installation, survey), priority, and a description of what is happening on site.
- A built-in assistant drafts a plan for the request. It works by retrieval over a seeded field guide (pump inspection, HVAC filters, solar panels, concrete cracks, electrical panels) — it matches the request text to the guide, then fills in a plan template from the matched entries only, and lists its sources. If nothing matches, it says so and falls back to a general site-visit checklist. No external model calls.
- The request flows through an event pipeline: submit → queue → process → notify. Each stage publishes an event on a small event bus, and the UI shows a status timeline for every request.
- Processing retries up to 3 times on a transient failure before the request is marked failed and the event lands on a dead-letter list.
- Ships with three seed requests so the board does not open empty, and everything you submit is saved in the browser.

## Quickstart

You need Node 18+ for the frontend, and Java 21 + Maven for the backend.

```bash
# frontend
cd frontend
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173). The frontend runs on its own in local demo mode — the same pipeline and assistant run in the browser, so it works with no server at all.

To run the backend too:

```bash
# backend (from the repo root)
cd backend
mvn spring-boot:run
```

The frontend proxies `/api` to `http://localhost:8080` in dev, and switches to server mode automatically when the backend answers. The backend keeps requests in memory, so restarting it clears the board.

To make a production build of the frontend:

```bash
cd frontend
npm run build
```

## API

| Method | Endpoint | What it does |
| --- | --- | --- |
| `POST` | `/api/requests` | Submit a request; runs the full pipeline and returns it with its plan and timeline |
| `GET` | `/api/requests` | List all requests |
| `GET` | `/api/requests/{id}` | Get one request |
| `GET` | `/api/requests/{id}/plan` | Get the drafted plan as plain text |

## Project structure

```
frontend/
  src/
    App.jsx                  # request state, server/local mode, filter wiring
    main.jsx                 # React entry point
    index.css                # all styling, plain CSS
    data/seed.js             # knowledge base entries and first-run seed requests
    lib/pipeline.js          # local event bus, retrieval, plan drafting, pipeline with retries
    lib/pipeline.test.js     # node:test tests for the local pipeline
    components/
      RequestForm.jsx        # new request form
      RequestList.jsx        # request list with status filter
      RequestDetail.jsx      # status timeline + assistant plan
backend/
  src/main/java/com/fieldforge/
    FieldForgeApplication.java
    model/                   # FieldRequest, RequestStatus, TimelineEvent, KnowledgeEntry
    events/                  # EventBus interface + in-memory implementation
    service/
      KnowledgeBase.java     # seeded field guide entries
      AssistantService.java  # retrieval + grounded plan drafting
      RequestService.java    # pipeline: submit -> queue -> process -> notify, with retries
    controller/
      RequestController.java # REST endpoints
  src/test/java/com/fieldforge/
    AssistantServiceTest.java
    RequestServiceTest.java
    InMemoryEventBusTest.java
```

## How it works

The event bus is the seam between the pipeline stages. `EventBus` is a small interface — `publish` and `subscribe` — and the in-memory implementation delivers events synchronously in publish order, with a dead-letter list for events whose handler threw. A cloud deployment would swap that implementation for one backed by SQS / SNS / EventBridge behind the same interface, without touching the handlers.

The assistant is deliberately boring: it scores the knowledge base by keyword overlap with the request title, description, and category, takes the top two matches, and fills in a plan template from those entries. Every step in a plan comes from a named source entry, and the response says when nothing matched. That keeps the output grounded and testable — the tests assert exact source titles for given requests.

## Tech stack

- React 18 + Vite 5, plain CSS, no component library
- Java 21 + Spring Boot 3 (REST API, in-memory store)
- Maven
- Tests: JUnit 5 for the backend, node:test for the frontend pipeline

## License

MIT — see [LICENSE](LICENSE).
