---
title: "Services that don't wait on each other: the event bus in Velora"
description: What I learned about service boundaries, integration events and queue naming while making the order and payment flow of my .NET Velora services event driven over RabbitMQ.
date: 2026-06-12
minRead: 7
cover: events
tags:
  - .NET
  - RabbitMQ
  - Microservices
  - Architecture
pair: event-bus
project: velora
---

Velora is a microservice based e-commerce backend I built with .NET. I started it because, while working on the frontend, I wanted to see end to end what sat behind the APIs I was consuming every day.

Splitting the services turned out easier than I expected, and connecting them harder. The real question is not how to split a service; it is how the pieces talk once they are apart.

## Where I drew the service boundaries

The solution has six services: Identity, Catalog, Basket, Order, Payment and Notification. I split them by business process, not by technical layer. Each service has its own database, its own model and its own API.

On the Order side I kept the layers apart too: `OrderService.Api`, `OrderService.Application`, `OrderService.Domain` and `OrderService.Infrastructure`. Domain rules live somewhere with no outside dependencies; data access and external integrations go to Infrastructure.

Clients do not call the services directly. In front there is an API Gateway built with Ocelot, with its routing rules in `ocelot.json`. Clients know a single address, and when the number of services behind it changes, the client side is not affected.

## Why not a synchronous call

The first instinct is for the Order service to call the Payment service directly when an order is created. That works, but it ties the two together: orders are taken while Payment is up and refused while it is down. And when Notification joins tomorrow, you have to open Order's code again.

So I built the flow on events. When Order starts an order it publishes `OrderStartedIntegrationEvent` without knowing who listens. Payment listens to that event, processes the payment and, depending on the result, publishes `OrderPaymentSuccessIntegrationEvent` or `OrderPaymentFailedIntegrationEvent`.

Order listens to those result events and updates the order's status. Neither service knows the other's address; they only share a contract.

## Abstracting the event bus

I did not want the services to speak to RabbitMQ directly, so I built a separate EventBus layer under `BuildingBlocks`.

`EventBus.Base` holds the contracts: `IEventBus`, `IIntegrationEventHandler`, `IntegrationEvent` and `InMemoryEventBusSubscriptionManager`, which keeps the subscriptions. The services only know these interfaces.

The concrete implementations live in their own projects: `EventBus.RabbitMQ` and `EventBus.AzureServiceBus`. `EventBusFactory` decides which one to use; it reads `EventBusType` from the configuration and creates the matching class, returning RabbitMQ by default.

The practical benefit: changing the messaging infrastructure is one configuration line. Not a single line of service code changes.

## Queue naming and normalisation

This was what confused me most at first. An event class's name and its queue's name do not have to match, and they should not.

The `ProcessEventName` method strips prefixes and suffixes from the class name according to the `DeleteEventPrefix` and `DeleteEventSuffix` flags in the configuration. `GetSubName` then appends `SubscriberClientAppName` to the cleaned name to build the subscription name.

The result: two services listening to the same event are bound to the same exchange but have **separate** queues. If they shared one queue, only one of them would get each message, not both. When a payment succeeds, Order has to update its status and Notification has to send a notification, so this separation is critical.

## What I watched on the RabbitMQ side

I kept the connection in its own `RabbitMQPersistentConnection` and added retries with exponential backoff using Polly. On a `BrokerUnreachableException` or `SocketException`, the wait doubles with every attempt. When the containers start, RabbitMQ is usually ready after the application; without this the service crashed in its first second.

When publishing I mark messages as persistent and declare queues as `durable`. Otherwise pending messages are lost when the broker restarts.

When consuming I do not let messages be acknowledged automatically. I call `BasicAck` after the handler has finished. With automatic acknowledgement, a failure halfway through the handler means the message is already gone; with manual acknowledgement it is removed only when the work is really done.

Each message is handled in its own DI scope, and the handler is resolved from that scope. Inside a long-lived service, this keeps scoped dependencies such as `DbContext` from leaking into each other.

## Keeping the infrastructure separate

Under `docker-compose-files` there are separate compose files for RabbitMQ, Redis, SQL Server and Consul. I split them instead of putting everything in one file; on a day when I am only working on RabbitMQ, I do not have to start the rest.

## What remains

The event driven approach keeps services loosely coupled, but there is a price: you cannot read the flow in one place. To understand why an order did not complete, you have to look at the logs of three services together.

So my next steps were to carry a correlation id on events and make the consumer side idempotent. When the same message arrives twice, the system has to produce the same result.

The source code is [on GitHub](https://github.com/uhutsancar/Velora/tree/main/SellingBuddy).

> **Update:** After this post I made payment requests idempotent and started publishing events through a transactional outbox. The details are in [Idempotent checkout](/en/blog/idempotent-checkout) and [The transactional outbox](/en/blog/transactional-outbox).
