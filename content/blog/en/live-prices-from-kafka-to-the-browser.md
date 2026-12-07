---
title: "From Kafka to the chart: live prices in Seanscope"
description: How Seanscope carries a price feed from Kafka to SignalR to a chart, and how it handles slow clients, the conflation window and React renders on the way.
date: 2026-11-28
minRead: 8
cover: realtime
tags:
  - SignalR
  - Kafka
  - React
  - Performance
pair: live-prices
project: seanscope
---

In Seanscope a watchlist with hundreds of rows sits next to a few charts and an order panel. Prices change several times a second. Writing every update into React state means re-rendering part of the component tree every time, and across hundreds of rows that cost grows fast.

This post follows a price from Kafka to a cell on the screen, and what I deliberately avoided at each step.

## Worker: 250 ms per symbol

Market data is written to the `market.quotes.live.v1` topic by a worker. The worker conflates quotes for the same instrument into 250 ms windows. People can barely follow a cell that changes four times a second; sending the values in between only costs bandwidth and renders.

The API applies the same window to open candles. A candle closing or being revised skips the window and goes out at once, because that is a result, not an intermediate value.

## API: each instance serves only its own watchers

Several API instances can run. Each reads Kafka with a consumer group of its own (`api-fanout-{machine}-{pid}-{instance}`) and forwards only the symbols its own connections subscribed to. Subscriptions are SignalR groups: `q:{feed}:{id}` for quotes, `b:{feed}:{id}:{interval}` for candles.

The decision that mattered most: **a slow client must never hold the others back.** Every connection has its own bounded send queue:

```csharp
outbox = Channel.CreateBounded<Outgoing>(
    new BoundedChannelOptions(256) { FullMode = BoundedChannelFullMode.DropOldest, SingleReader = true },
    _ => Interlocked.Exchange(ref resync, Overflowed));
```

When the queue fills, the oldest price update is dropped and the client gets a `Resync` message. It then refetches the current state of its symbols over HTTP. Missing a price is fine; keeping a wrong one on screen is not. A failed send takes the same path, and the pump keeps going.

## Browser: prices never enter React state

The connection uses the MessagePack protocol, which is smaller than JSON and faster to decode. Incoming quotes live in a `QuoteStore` outside React. Rows read it through `useSyncExternalStore` and hear about changes only to their own symbol.

Notifications are batched too: keys that change within a frame collect in a set and are announced once per frame with `requestAnimationFrame`.

```ts
class QuoteStore {
  // ...
  schedule(key: string): void {
    this.pending.add(key)
    this.frame ??= requestAnimationFrame(this.run)
  }
}
```

A price that changes three times in one frame becomes one update on screen. Charts skip the store entirely; series updates go straight to the charting library.

HTTP snapshots and live messages are merged by their `seq` field, so a late HTTP response can never overwrite a newer live price.

## Disconnects

In a virtualised list, rows mount and unmount as you scroll. Releasing a subscription on every unmount would mean a burst of subscribe and unsubscribe calls during a fast scroll, so a released subscription lingers for two seconds; if the row comes back, nothing happened. Snapshot requests for newly mounted rows are gathered in a 20 ms window and sent as one request.

After a disconnect the chart fills in the missing candles itself when the connection returns. A price that has not updated for more than five seconds is marked stale on screen, so nobody trusts an old number.

## Measuring it

Most of these decisions became clear once I looked at the OpenTelemetry and Prometheus metrics. The time between the worker receiving a price and the API sending it is recorded for every message, and slow clients have their own counter. Seeing those two lines side by side in Grafana showed the difference between "feels fast" and "is fast".

The full source is [on GitHub](https://github.com/uhutsancar/seanscope).
