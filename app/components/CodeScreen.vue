<script lang="ts">
/*
 * An editor or a terminal, to put inside a device's display: a title bar
 * with the file (or shell) name, line numbers and lightly coloured code.
 * The snippets are the code from the posts and projects (the Redis SET NX
 * check from Velora's checkout, Seanscope's frame batching, MotionMeet's
 * outbox write) and the commands that run them. The display is a size
 * container, so everything is set in cqw and scales with the machine.
 */
interface Snippet {
  file: string
  terminal?: boolean
  code: string
}

const SNIPPETS: Record<string, Snippet> = {
  checkout: {
    file: 'CheckoutIdempotency.cs',
    code: `public Task<bool> TryRegisterCheckoutAsync(
    string customerId,
    string requestId,
    string requestHash) =>
    // SET NX: succeeds only the first time
    // this request id is seen.
    database.StringSetAsync(
        CheckoutKey(customerId, requestId),
        requestHash,
        CheckoutIdempotencyTtl,
        When.NotExists);`,
  },
  quotes: {
    file: 'quote-store.ts',
    code: `class QuoteStore {
  private pending = new Set<string>()
  private frame: number | null = null

  schedule(key: string): void {
    this.pending.add(key)
    this.frame ??= requestAnimationFrame(this.run)
  }
}`,
  },
  outbox: {
    file: 'posts.repository.ts',
    code: `await db.transaction().execute(async (trx) => {
  const post = await trx
    .insertInto('posts')
    .values(input)
    .returningAll()
    .executeTakeFirstOrThrow()

  // Same transaction: the event cannot be lost.
  await trx
    .insertInto('outbox')
    .values({
      topic: 'post.created',
      payload: { postId: post.id },
    })
    .execute()
})`,
  },
  document: {
    file: 'conversation.json',
    code: `// embed: the messages live in the conversation
{
  "_id": "c_48",
  "subject": "Fatura",
  "messages": [
    { "from": "visitor", "text": "Merhaba" },
    { "from": "agent", "text": "Buyurun" }
  ]
}

// reference: each message points back to it
{ "conversationId": "c_48", "from": "visitor" }`,
  },
  workflow: {
    file: 'quality.yml',
    code: `name: quality
on: [pull_request]

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - run: pnpm install --frozen-lockfile
      - run: pnpm turbo run lint typecheck test`,
  },
  deploy: {
    file: 'zsh',
    terminal: true,
    code: `$ helm upgrade --install velora ./charts/velora
Release "velora" has been upgraded.
$ kubectl get pods -n velora
NAME                      READY  STATUS
gateway-6c9f7d8b5-x2kq4   1/1    Running
identity-7d4b9c6f-l8mzt   1/1    Running
catalog-5f8d7c9b-q4nvp    1/1    Running
basket-6b7c8d9f-t7hwr     1/1    Running
order-84c6d7f9b-k3jxs     1/1    Running
rabbitmq-0                1/1    Running`,
  },
  logs: {
    file: 'zsh',
    terminal: true,
    code: `$ curl -s localhost:5000/health
{"status":"Healthy","db":"Healthy","bus":"Healthy"}
$ docker compose logs -f order-api
info  OrderCreated    trace=4bf92f35  12 ms
info  StockReserved   trace=4bf92f35   8 ms
info  PaymentSuccess  trace=4bf92f35  41 ms
info  OrderPaid       trace=4bf92f35   6 ms
warn  Retry 1/3       trace=a07c2e19  bus`,
  },
}

const KEYWORDS = new Set([
  'public',
  'private',
  'async',
  'await',
  'return',
  'const',
  'let',
  'new',
  'class',
  'this',
  'import',
  'from',
  'export',
  'true',
  'false',
  'null',
  'void',
  'string',
  'number',
  'bool',
])

type Token = [text: string, kind: string]

// A small, deterministic colouring: comments, strings, numbers, keywords,
// calls, types and YAML keys. Enough to read as code, not a full grammar.
function highlight(line: string): Token[] {
  const tokens: Token[] = []
  const pattern = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d[\d.]*\b)|([A-Z_][\w-]*)(?=\s*:(?:\s|$))|([A-Z_]\w*)(?=\()|([A-Z_]\w*)|(\s+|.)/gi
  for (const m of line.matchAll(pattern)) {
    if (m[1])
      tokens.push([m[1], 'comment'])
    else if (m[2])
      tokens.push([m[2], 'string'])
    else if (m[3])
      tokens.push([m[3], 'number'])
    else if (m[4])
      tokens.push([m[4], 'key'])
    else if (m[5])
      tokens.push([m[5], 'call'])
    else if (m[6])
      tokens.push([m[6], KEYWORDS.has(m[6]) ? 'keyword' : /^[A-Z]/.test(m[6]) ? 'type' : 'plain'])
    else
      tokens.push([m[0], 'plain'])
  }
  return tokens
}

function shell(line: string): Token[] {
  if (line.startsWith('$ '))
    return [['$ ', 'prompt'], [line.slice(2), 'command']]
  return line.split(/(Running|Healthy|warn|info)/).filter(Boolean).map(part => [
    part,
    part === 'Running' || part === 'Healthy' || part === 'info' ? 'ok' : part === 'warn' ? 'warn' : 'output',
  ])
}
</script>

<script setup lang="ts">
const props = defineProps<{
  snippet: keyof typeof SNIPPETS | string
}>()

const current = computed(() => SNIPPETS[props.snippet] ?? SNIPPETS.checkout!)
const lines = computed(() => current.value.code.split('\n').map(line => current.value.terminal ? shell(line) : highlight(line)))
</script>

<template>
  <div class="code absolute inset-0 flex flex-col" :class="{ 'code--term': current.terminal }" aria-hidden="true">
    <div class="code-bar flex flex-none items-center">
      <span class="code-dots"><i /><i /><i /></span>
      <span class="code-tab">{{ current.file }}</span>
    </div>
    <div class="code-body flex-1 overflow-hidden">
      <p v-for="(line, i) in lines" :key="i" class="code-line">
        <span v-if="!current.terminal" class="code-num">{{ i + 1 }}</span>
        <span class="code-text"><span v-for="(token, j) in line" :key="j" :class="`t-${token[1]}`">{{ token[0] }}</span></span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.code {
  background: #0d0f14;
  color: #c9ced8;
  font-family: ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace;
}

.code-bar {
  gap: 2.4cqw;
  height: 6.4cqh;
  padding-inline: 2.2cqw;
  background: #16181f;
  border-bottom: 1px solid rgb(255 255 255 / 0.06);
}

.code-dots {
  display: flex;
  gap: 0.8cqw;
}

.code-dots i {
  width: 1.1cqw;
  height: 1.1cqw;
  border-radius: 50%;
  background: #3a3d47;
}

.code-tab {
  padding: 0.6cqw 1.6cqw;
  border-radius: 0.6cqw 0.6cqw 0 0;
  background: #0d0f14;
  color: #e6e9ef;
  font-size: 1.55cqw;
  align-self: flex-end;
}

.code-body {
  padding: 3cqh 0 0;
  font-size: 1.85cqw;
  line-height: 1.62;
}

.code--term .code-body {
  padding-left: 2.6cqw;
  font-size: 1.7cqw;
}

.code-line {
  display: flex;
  white-space: pre;
}

.code-num {
  flex: none;
  width: 5.2cqw;
  padding-right: 1.8cqw;
  color: #4b5060;
  text-align: right;
}

.t-comment { color: #6b7385; font-style: italic; }
.t-string { color: #a5d6a7; }
.t-number { color: #f4a261; }
.t-keyword { color: #c792ea; }
.t-type { color: #ffcb6b; }
.t-call { color: #82aaff; }
.t-key { color: #89ddff; }
.t-prompt { color: #8cf21a; }
.t-command { color: #f2f4f8; }
.t-output { color: #9aa1b1; }
.t-ok { color: #8cf21a; }
.t-warn { color: #f4a261; }
</style>
