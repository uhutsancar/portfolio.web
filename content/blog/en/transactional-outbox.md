---
title: "No lost events: the transactional outbox in Velora and MotionMeet"
description: How to guarantee a database change and the message announcing it together, from the simple publisher in Velora to MotionMeet's setup with publisher confirms, retries and idempotent consumers.
date: 2026-11-24
minRead: 7
cover: outbox
tags:
  - RabbitMQ
  - PostgreSQL
  - Microservices
  - Architecture
pair: outbox
project: motionmeet
---

An order is created and other services need to know about it. At first sight the code is two lines: write the order to the database, then send `OrderCreated` to the message queue. The problem lives between those two lines. If the process crashes after the database write, the event never leaves; if the event goes out and the transaction rolls back, an order that does not exist has been announced.

Publishing to a broker cannot be part of a PostgreSQL or SQL Server transaction. The transactional outbox is the plainest way to close that gap.

## The idea

You write the event not to the broker but **to a table, inside the same transaction**. The order and the row announcing it are either saved together or not at all. A separate process reads that table, carries the events to the broker and marks the ones it has sent.

The price is that delivery becomes "at least once". If the publisher crashes after sending a message but before marking it, the same event can go out twice. That is why the other half of the outbox is **an idempotent consumer.**

## Velora: the simplest version

In Velora, the Order and Catalog services write their outgoing integration events to outbox tables with EF Core. Once a second, a `BackgroundService` takes the oldest 50 unprocessed rows, publishes them in order and fills in `ProcessedAtUtc`. If a publish fails, the attempt count goes up, the error is written to the row and the loop stops for that round; it does not skip ahead, so the order is kept.

Even this much solves the real problem: an order taken while the broker is down is not lost, only delayed.

## MotionMeet: close to production

In MotionMeet I took the same idea further and wrote the decisions down in an ADR. The main differences:

**Publishing is confirmed.** Messages go to RabbitMQ on a confirm channel with the `mandatory` flag. A row becomes `published` only when the broker acknowledges the message and does not return it as unroutable.

**Rows are claimed with locks.** Several workers can read the same table; rows are claimed with `FOR UPDATE SKIP LOCKED` and a time-limited lease based on the database clock. Failed attempts back off exponentially with ±20% jitter; after ten attempts the row becomes `dead` and waits until an operator sends it again.

**Consumers acknowledge when the work is done.** Each consumer has a durable queue, four retry queues of 10 seconds, 1 minute, 5 minutes and 30 minutes, and a `.dead` queue. Malformed envelopes and unknown schema versions go straight to `.dead`.

**Duplicates are filtered by one table.** The `processed_events (consumer, event_id)` table records which consumer has handled which event. Consumers that only write to the database insert this record in the same transaction as their effects, so even if an event arrives twice, its effect happens once.

**It also runs without a broker.** With `OUTBOX_TRANSPORT=direct`, events are applied in the same process; that is the fallback path. Both paths go through the same `applyEventOnce` function, so switching the transport cannot make an event apply twice.

## What I did not choose

I did not choose Kafka; for three event types there was no need for replay or an analytics stream, and the operating cost was out of proportion. I did not promise ordering either: consumers look at the current state in the database, not at the data in the event, so order does not matter.

The measured result: the delay before an event is handled went from "up to 60 seconds" to the publisher's polling interval (1 second by default); the RabbitMQ smoke test measured 644 ms from commit to applied.

## What I took from it

Setting up an outbox takes an afternoon. The real work is answering "what happens if the same message arrives twice?" honestly for every consumer.

Sources: [MotionMeet](https://github.com/uhutsancar/motionmeet.app_monorepo), [Velora](https://github.com/uhutsancar/Velora).
