---
title: "One click, one order: idempotent checkout in Velora"
description: How Velora turns double clicks, network timeouts and retries into a single order, with Redis SET NX, a payload hash and a short-lived lock.
date: 2026-11-20
minRead: 6
cover: idempotency
tags:
  - .NET
  - Redis
  - Microservices
  - Reliability
pair: idempotent-checkout
project: velora
---

The "Place order" button gets pressed twice more often than you would think. Sometimes the user is impatient; sometimes a mobile network sends the request but loses the response, and the client retries. To the server both requests look legitimate. The result: two orders, two stock reservations, maybe two payments.

In Velora I solved this by making the checkout request **idempotent**: however many times the same request arrives, it creates one order.

## The request's identity comes from the client

On the first attempt the storefront creates a request id with `crypto.randomUUID()` and stores it in `sessionStorage`; every later attempt, even after a reload, sends the same id in the `x-request-id` header. Generating the id on the server would not work: a client whose response was lost on the way would never learn which id it got.

The Basket service records the id in Redis with `SET NX`, which succeeds only if the key does not exist yet:

```csharp
public Task<bool> TryRegisterCheckoutAsync(string customerId, string requestId, string requestHash) =>
    // SET NX: succeeds only the first time this request id is seen.
    database.StringSetAsync(
        CheckoutKey(customerId, requestId),
        requestHash,
        CheckoutIdempotencyTtl,
        When.NotExists);
```

The key combines the customer and the request id, so it cannot collide with another user's.

## Same id, different payload

Looking at the id alone is not enough. If a bug sends the same id with a different address or payment method, returning the first request's result would be wrong. So next to the id, a SHA-256 hash of the request is stored, computed from the user, the address fields, the payment provider and the payment token.

When a second request arrives, the stored hash is compared with the new one. If they match, it is a retry and gets the first request's result. If not, it is rejected with `409 idempotency_conflict`. I would rather fail loudly than quietly create the wrong order.

## Two requests at the same moment

`SET NX` makes sure only one of two simultaneous requests registers, but the one that does still needs time to finish. What does the other one get meanwhile? For that there is a short-lived lock tied to the request id. It is taken with a random token and released only by whoever holds that token, through a small Lua script, so an expired lock cannot be deleted by another request by mistake.

## The price does not come from the client

The second half of checkout is the price. Basket prices are shown in the client, but the price that goes into the order is not taken from it. Basket asks Catalog for a server-calculated quote with an expiry; coupons and campaigns are part of that quote, and the order is created from it.

Then the `OrderCreated` event is published and the client gets `202 Accepted`. Catalog reserves stock inside a transaction. If the reservation is refused, the order is cancelled before payment; if payment fails, the reservation is released.

## I didn't believe it until it was tested

The happy path of code like this always works. Velora's stack verification script sends the same checkout request a second time and checks that it still gets `202`; the live test covers a concurrent race for the same product's stock and recovery after a broker outage.

The code is [on GitHub](https://github.com/uhutsancar/Velora).
