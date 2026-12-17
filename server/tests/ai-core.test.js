import test from "node:test";

import assert from "node:assert/strict";

import {
  setTimeout as sleep,
} from "node:timers/promises";

import { z } from "zod";

import {
  CircuitBreaker,
} from "../src/services/ai/core/circuitBreaker.js";

import {
  ConcurrencyManager,
} from "../src/services/ai/core/concurrencyManager.js";

import {
  getBackoffDelay,
} from "../src/services/ai/core/retry.js";

import {
  parseStructuredResponse,
} from "../src/services/ai/core/responseParser.js";


// ====================================
// RETRY TESTS
// ====================================

test(
  "retry delay increases exponentially",
  () => {
    const options = {
      baseMs: 500,
      maxMs: 3000,
      random: () => 1,
    };

    assert.equal(
      getBackoffDelay(0, options),
      500
    );

    assert.equal(
      getBackoffDelay(1, options),
      1000
    );

    assert.equal(
      getBackoffDelay(2, options),
      2000
    );
  }
);

test(
  "retry delay respects maximum",
  () => {
    const delay =
      getBackoffDelay(10, {
        baseMs: 500,
        maxMs: 3000,
        random: () => 1,
      });

    assert.equal(delay, 3000);
  }
);


// ====================================
// RESPONSE PARSER TESTS
// ====================================

const schema = z.object({
  text: z.string().min(1),
}).strict();

test(
  "valid JSON is parsed",
  () => {
    const result =
      parseStructuredResponse(
        '{"text":"Improved content"}',
        schema
      );

    assert.equal(
      result.text,
      "Improved content"
    );
  }
);

test(
  "JSON code fences are removed",
  () => {
    const result =
      parseStructuredResponse(
        '```json\n{"text":"Valid"}\n```',
        schema
      );

    assert.equal(result.text, "Valid");
  }
);

test(
  "invalid JSON is rejected",
  () => {
    assert.throws(
      () =>
        parseStructuredResponse(
          "{invalid",
          schema
        ),

      {
        code: "INVALID_AI_JSON",
      }
    );
  }
);

test(
  "incorrect response type is rejected",
  () => {
    assert.throws(
      () =>
        parseStructuredResponse(
          '{"text":123}',
          schema
        ),

      {
        code: "INVALID_AI_RESPONSE",
      }
    );
  }
);


// ====================================
// CIRCUIT BREAKER TESTS
// ====================================

test(
  "circuit opens after threshold failures",
  () => {
    const circuit =
      new CircuitBreaker({
        threshold: 3,
      });

    for (let i = 0; i < 3; i++) {
      const settle =
        circuit.acquire();

      settle("failure");
    }

    assert.equal(
      circuit.getStatus().state,
      "OPEN"
    );

    assert.equal(
      circuit.acquire(),
      null
    );
  }
);

test(
  "half-open circuit allows one probe",
  () => {
    let time = 0;

    const circuit =
      new CircuitBreaker({
        threshold: 1,
        cooldownMs: 1000,
        now: () => time,
      });

    circuit.acquire()("failure");

    time = 1001;

    const probe = circuit.acquire();

    assert.equal(
      circuit.getStatus().state,
      "HALF_OPEN"
    );

    assert.equal(
      circuit.acquire(),
      null
    );

    probe("success");

    assert.equal(
      circuit.getStatus().state,
      "CLOSED"
    );
  }
);

test(
  "failed recovery probe reopens circuit",
  () => {
    let time = 0;

    const circuit =
      new CircuitBreaker({
        threshold: 1,
        cooldownMs: 1000,
        now: () => time,
      });

    circuit.acquire()("failure");

    time = 1001;

    circuit.acquire()("failure");

    assert.equal(
      circuit.getStatus().state,
      "OPEN"
    );
  }
);


// ====================================
// CONCURRENCY TESTS
// ====================================

test(
  "concurrency limit is respected",
  async () => {
    const manager =
      new ConcurrencyManager({
        maxConcurrent: 2,
        maxQueue: 10,
      });

    let active = 0;
    let peak = 0;

    async function task() {
      active++;

      peak = Math.max(
        peak,
        active
      );

      await sleep(20);

      active--;
    }

    await Promise.all(
      Array.from(
        { length: 5 },
        () => manager.run(task)
      )
    );

    assert.equal(peak, 2);

    assert.equal(
      manager.getStatus().active,
      0
    );
  }
);

test(
  "queue overflow is rejected",
  async () => {
    const manager =
      new ConcurrencyManager({
        maxConcurrent: 1,
        maxQueue: 0,
      });

    const release =
      await manager.acquire();

    try {
      await assert.rejects(
        manager.acquire(),

        {
          code: "AI_QUEUE_FULL",
        }
      );

    } finally {
      release();
    }
  }
);

test(
  "cancelled waiting job is removed",
  async () => {
    const manager =
      new ConcurrencyManager({
        maxConcurrent: 1,
        maxQueue: 2,
      });

    const release =
      await manager.acquire();

    const controller =
      new AbortController();

    const pending =
      manager.acquire(
        controller.signal
      );

    assert.equal(
      manager.getStatus().queued,
      1
    );

    controller.abort();

    await assert.rejects(pending);

    assert.equal(
      manager.getStatus().queued,
      0
    );

    release();
  }
);