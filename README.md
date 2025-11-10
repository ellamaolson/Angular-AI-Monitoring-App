# Case Study — Responsible AI Model Oversight (Frontend Only)

Welcome! Your task is to build a small **Angular** application that helps risk/compliance teams
**monitor a model, investigate predictions, and walk through a lightweight compliance checklist**.
This is **frontend-only**; you’ll consume a mocked REST API (provided in `data.json`).

> Timebox: **3 hours**. Aim for completeness of the critical user journeys over breadth.

---

## Scenario

You’re building a slice of a Responsible AI oversight UI for a binary classification model
(**"CreditRisk–v3"**). Users need to:

1. See model **health & drift** at a glance.
2. **Search & inspect predictions**, including explanations.
3. Review **audit events**.
4. Complete a **compliance checklist** and export a summary.

(Think of Deeploy’s focus on explainability, monitoring, and governance.)

---

## What to Build (Minimum)

### 1) Model Overview

- Card(s) with: model name, version, owner, last deployment, total predictions (24h), error rate (24h),
  and drift indicator. Data from `/api/models/:id` and `/api/metrics/:modelId`.
- A small sparkline or simple trend chips for latency or accuracy (client-side, from recent metrics).

### 2) Predictions Explorer

- A searchable, paginated table from `/api/predictions?modelId=...&q=&page=&limit=`.
- Columns: `id`, `timestamp`, `inputSummary` (e.g., age/income), `score`, `decision` (Approve/Deny), `latencyMs`.
- Row click opens a **details drawer/page** showing:
  - Full `inputFeatures`.
  - `explanations` (top-k features with contribution).
  - A compact **fairness** section showing `sensitiveAttributes` and a disclaimer.

### 3) Audit Log

- Stream-like list from `/api/audit?modelId=...&type=&page=` with filters by `type` (DEPLOY, PREDICT, POLICY, ERROR).
- Each item shows timestamp, actor, type, and message.

### 4) Compliance Checklist

- Render checklist steps from `/api/checklists/:id`.
- Let users toggle items complete/incomplete and add a short note per item (local state is fine).
- “Export Summary” → generate a **downloadable JSON** or **plain text** summary of current completion.

---

## Nice-to-Have (Stretch, optional)

- **ETag-style caching** (store last fetched and show "stale" badge).
- **A11y polish**: focus management when opening details; labelled inputs; visible focus states.
- **Error states** and **retry** with exponential backoff for the Predictions list.
- **Theming** via SCSS variables (light/dark toggle).
- **Route structure**: `/overview`, `/predictions`, `/audit`, `/compliance`.

---

## Tech Constraints

- **Angular** (v15+), **TypeScript**.
- SCSS (SASS) for styling.
- REST-only via `fetch` or `HttpClient`.
- No backend coding required.

You can use either:

- `json-server` to serve `data.json` on `http://localhost:4000`, or
- `angular-in-memory-web-api`.

---

## API (Mock)

Base URL (recommended): `http://localhost:4000/api`

### Models

`GET /api/models/:id`

```ts
type Model = {
  id: string;
  name: string;
  version: string;
  owner: string;
  createdAt: string;
  lastDeployedAt: string;
  tags: string[];
  riskTier: 'low' | 'medium' | 'high';
};
```
