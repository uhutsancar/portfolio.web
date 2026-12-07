---
title: "Live chat in Supbort.io: rooms, reconnection and message order"
description: What I learned about rooms, reconnection and message order while building a live support system that is embedded in a site with one line of code.
date: 2026-03-10
minRead: 5
cover: chat
tags:
  - Socket.IO
  - Node.js
  - Real Time
pair: socket-chat
project: supbort
---

Supbort.io is a SaaS live support system that is added to a website with one line of code. Visitors write through the widget, the support team answers from the admin panel, and one panel can manage several sites.

I built the real-time side with Socket.IO. What took the most effort was not delivering a message; it was keeping the system consistent when the connection drops, when the tab goes to the background, or when the same user connects from two devices.

## Rooms

Every conversation has its own room. When a visitor connects they join their conversation's room; a support team member also joins a room that lets them follow every conversation of the site they belong to.

This split mattered because one visitor must never see another visitor's messages. "Send to everyone and filter on the client" looks easy, but it is not acceptable for security.

## Authentication

I verify the JWT during the socket handshake. If the token is invalid, the connection is never established.

On the support team's side there is one more check: the server verifies that the room a user wants to join really belongs to a site they are authorised for. Trusting the room sent by the client would have opened the whole panel.

## Message order and reconnection

When a socket drops and reconnects, messages sent while it was down do not reach the client. To solve this I do not only stream messages over the socket; I also write them to the database. When the client reconnects, it fetches everything after the timestamp of its last message over REST.

So the socket is for instant delivery, and the database is the source of truth. Setting up this split from the start prevented many inconsistencies later.

On the user experience side, I show a message on screen as soon as it is sent and update its state when the server confirms it. If no confirmation arrives, the message stays as "not sent" and can be retried.

## Constraints of the widget

Because the widget runs on someone else's site, it must not be affected by the page's styles. Style isolation and z-index management took more of my time than the real-time part.

On mobile, the chat area shifting when the keyboard opens, safe areas and viewport height were a topic of their own. A widget looking right on desktop does not mean it works on mobile.

## What I took from it

When you build a real-time feature, the real work is not delivering the message; it is planning for the connection dropping, lagging or being opened twice. Adding these scenarios later is much harder than designing for them from the start.
