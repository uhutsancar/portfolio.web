---
title: "Embed or reference in MongoDB? Let the queries decide"
description: Building the data model around how the application queries it, choosing between embedding and referencing, and how that choice affects pagination and index performance.
date: 2026-04-28
minRead: 5
cover: documents
tags:
  - MongoDB
  - Data Modelling
  - Performance
pair: mongodb
project: supbort
---

When I work with MongoDB, the decision that costs me the most time is how to model the data. Coming from relational databases, it is possible to split everything into separate collections, but that rarely fits what the application actually queries.

My starting point is this: **I build the data model around how the application reads the data, not around how the entities relate to each other.**

## When I embed

If a piece of data is always read together with its parent document and never queried on its own, embedding makes life easier. A user's address, a product's list of variants or a settings object belong here.

The gain is clear: one query brings everything back, with no join-like step.

But you have to be sure the embedded array does not grow without limit. If a document keeps growing, for example because it holds every message of a chat, this approach eventually runs into the document size limit and needless data transfer.

## When I reference

If the data means something on its own, is listed, filtered or read page by page, I move it to its own collection.

In the first version of Supbort.io I kept messages in a separate collection. A conversation has no upper limit on messages, messages are paginated by date, and they can be searched. Embedding them in the conversation document would have meant reading thousands of messages every time a conversation opened.

By the same logic, data that is referenced from several places and has to be updated in one place stays as a reference. Otherwise you have to update the same information in dozens of documents.

## Indexes and pagination

Once the model is decided, the query side still needs attention.

I think about the fields each query filters and sorts on together and build a compound index for them. If the sort field is not part of the index, MongoDB has to sort the data in memory, and that cost shows as the data grows.

For pagination I prefer moving forward with a cursor on the sort field instead of `skip`. `skip` is fine on small data sets, but on deep pages it has to scan every record it skips.

I also select only the fields each query really needs. Fetching the whole document for a list screen is not free, on the database or on the network.

## The questions I ask

Is this data queried on its own? Does it grow without limit? Is it always read together with the parent document? Is it updated from more than one place?

In most cases, the answers to these four questions make the decision for me.

> **Note:** Supbort.io runs on PostgreSQL today. The same questions lead to the same decision in a relational schema: messages still live in their own table and are read page by page per conversation.
