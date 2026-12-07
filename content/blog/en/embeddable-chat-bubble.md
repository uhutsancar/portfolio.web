---
title: "A 25 KB chat widget that looks the same on every site"
description: Isolating Supbort.io's widget from the host page with Shadow DOM, guarding its size with a budget at build time, and tying resent messages to a single rule.
date: 2026-11-14
minRead: 5
cover: widget
tags:
  - Shadow DOM
  - Performance
  - Frontend
  - Socket.IO
pair: widget
project: supbort
---

The only part of Supbort.io a visitor sees is the chat bubble in the bottom corner. The site owner adds it with one script tag; after that, nothing is under my control. The page's CSS, fonts, other scripts and the visitor's connection are different on every site. This post covers three decisions that make the bubble hold up against that uncertainty.

## Keep the host's styles out

A page's broad rules, such as `button` or `*`, also apply inside a bubble added to the ordinary DOM tree. Prefixing class names does not fix this, because inherited font, line height and colour still get through.

The fix was to run the bubble inside a Shadow DOM. At the root, `:host { all: initial; }` resets everything inherited, and then I define my own variables. The page's rules can no longer reach inside the bubble, and the bubble's rules do not spill onto the page.

## Guard the size with a budget

The bubble loads on a page that never asked for it; its weight comes straight out of the site owner's performance. So the script has no dependencies and weighs 25.6 KB gzipped.

To keep it that way, `scripts/check-bundle-size.mjs` runs at build time and compares the gzipped output with a 35 KB budget. If the budget is exceeded, the build fails. A decision like "let's add a small library" is then made deliberately, not silently.

Within that limit there are 8 languages, pre-chat and offline forms, ratings, file sharing and identity verification.

## Never store the same message twice

A visitor's connection can be weak. If a message reaches the server but the acknowledgement does not come back, the client sends it again. If the server treats it as a new message, it shows up twice in the conversation.

Every message is sent with a `clientMessageId` generated on the client, and the `(conversation_id, client_message_id)` pair is unique in the database. A resent message hits the same row and the server returns the first record. Because the rule lives in a single constraint, a duplicate cannot appear whichever path the message takes.

## What I took from it

Code that runs on someone else's page needs more discipline than code on your own. When isolation, a budget and idempotency are there from the start, the bubble behaves the same on every site.

Source: [Supbort.io](https://github.com/uhutsancar/support.io).
