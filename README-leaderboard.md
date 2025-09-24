# Scoreboard Module — Backend Specification

> **Goal:** Provide a production-ready specification for a backend module that powers a *Top 10 live scoreboard* with strong integrity guarantees against malicious increments.

---

## 1) High-level Overview

- **Users perform actions** (details out-of-scope). Completing an action should **increase user’s score**.  
- The **client** calls the API to update the score.  
- The **scoreboard** shows the **Top 10** scores and updates **live**.  
- We must **prevent malicious users** from forging score increments.

**Key design choices**  
- Event-sourced counter: *append-only* score events + materialized totals  
- JWT auth + short-lived **Action Integrity Token (AIT)** per action  
- Idempotency via unique `action_id`  
- WebSocket/SSE for live updates, backed by Redis pub/sub  
- Rate limiting + replay protection  

---

## 2) Architecture

### Components
- **API Service** (Node/TS or equivalent)
- **Postgres**: `score_events` (append-only), `user_scores` (materialized)  
- **Redis**: ZSET for leaderboard, pub/sub for updates  
- **WebSocket/SSE Gateway** for live updates  
- **Auth Provider** for JWT  

### Data Model
```sql
CREATE TABLE score_events (
  id         UUID PRIMARY KEY,
  user_id    UUID NOT NULL,
  delta      INT NOT NULL CHECK (delta > 0),
  action_id  UUID NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_scores (
  user_id    UUID PRIMARY KEY,
  total      BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_score_events_user ON score_events(user_id);
```

---

## 3) API Contract

### `POST /v1/scores/increment`
- **Headers**:  
  - `Authorization: Bearer <JWT>`  
  - `X-Action-Token: <HMAC token>`  
- **Body**:  
  ```json
  { "action_id": "uuid", "delta": 5 }
  ```
- **Responses**:  
  - `200 OK` → `{ total, applied:true }`  
  - `409 Conflict` → `{ applied:false, reason:"duplicate_action" }`  
  - `403 Forbidden` → invalid/mismatched AIT  

### `GET /v1/leaderboard/top`
- Returns Top 10 (or `?limit=N`)  

### `GET /v1/leaderboard/ws`
- WebSocket subscription for live updates  

### `GET /v1/leaderboard/subscribe`
- SSE fallback  

---

## 4) Flow Diagram
![Sequence Diagram](./sequence.png)

---

## 5) Security & Integrity

- **JWT** → authenticate user  
- **AIT (HMAC token)** → proves delta/action_id not tampered  
- **Idempotency** → unique `action_id` enforced in DB  
- **Rate limiting** per user & IP  
- **Replay protection** → short AIT expiry (≤60s)  

---

## 6) Consistency & Failure

- Writes: DB transaction → update totals + insert event  
- Reads: Redis ZSET (fast Top N), fallback to DB  
- Redis down? → still accept writes, rebuild ZSET from DB later  

## 7) Improvements

### 7.1 Anti‑cheat (prevention + detection + response)

**Prevention (write‑time):**
- JWT required for `/v1/scores/increment`.
- **Action Integrity Token (AIT)** — HMAC‑signed with claims `{ user_id, action_id (uuid), delta, exp }`, TTL ≤ 60s.
- **Idempotency** — unique `action_id` (DB unique index) → 409 or `{applied:false}` on replay.
- **Delta bounds** — e.g., `1 ≤ delta ≤ 50`.
- **Velocity limit** — e.g., max **100 delta / 10 min** per user (sliding window).
- **Burst limit** — token bucket, e.g., **10 increments/min** (refill 1/s).
- **Per‑IP rate limit**; graylist suspicious IPs.
- **Cooldowns** — minimal gap between similar actions (if action type known).

**Detection (near real‑time):**
- Maintain **risk score** per user based on:
  - velocity spikes, repeated max deltas, unusual time‑of‑day,
  - IP/UA churn, geo jumps,
  - invalid AIT attempts (403s), duplicate `action_id`s.
### 7.2 Leaderboard integrity

## 8) Test Checklist

- **Ties**: two users reach same score; ranks deterministic across reloads.
- **Duplicate**: same `action_id` → 409 or `{ applied:false }`; Redis `SETNX` guard works.
- **AIT tamper/expire**: delta/action mismatch or expired → 403.
- **Burst & velocity**: exceed limits → 429; counters reset correctly.
- **Quarantine flow**: high-risk user → events flagged; Top‑N excludes; `202` returned.
- **Redis outage**: writes succeed; rebuild job restores ZSET from DB snapshot.
- **Rebuild correctness**: after synthetic corruption, drift = 0 post-rebuild.
