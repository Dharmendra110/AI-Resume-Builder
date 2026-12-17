import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

import validate from "../src/middlewares/validate.js";

const bodySchema = z.object({
  name: z.string().trim().min(2),
  age: z.coerce.number().int().min(18),
}).strict();

test("valid body is parsed and transformed", () => {
  const req = {
    body: {
      name: "  Alex  ",
      age: "25",
    },
  };

  let called = false;

  validate(bodySchema)(req, {}, (error) => {
    assert.equal(error, undefined);
    called = true;
  });

  assert.equal(called, true);

  assert.deepEqual(req.validated.body, {
    name: "Alex",
    age: 25,
  });
});

test("invalid body returns a validation error", () => {
  const req = {
    body: {
      name: "",
      age: 10,
    },
  };

  validate(bodySchema)(req, {}, (error) => {
    assert.equal(error.statusCode, 400);

    assert.equal(
      error.code,
      "VALIDATION_ERROR"
    );

    assert.equal(error.errors.length, 2);
  });
});

test("multiple validations preserve previous data", () => {
  const req = {
    params: {
      id: "resume-123",
    },

    body: {
      name: "Alex",
      age: 25,
    },
  };

  const paramsSchema = z.object({
    id: z.string().min(1),
  });

  validate(paramsSchema, "params")(
    req,
    {},
    (error) => {
      assert.equal(error, undefined);
    }
  );

  validate(bodySchema)(req, {}, (error) => {
    assert.equal(error, undefined);
  });

  assert.equal(
    req.validated.params.id,
    "resume-123"
  );

  assert.equal(
    req.validated.body.name,
    "Alex"
  );
});

test("query validation converts pagination values", () => {
  const schema = z.object({
    page: z.coerce.number().int().min(1),
  });

  const req = {
    query: {
      page: "2",
    },
  };

  validate(schema, "query")(
    req,
    {},
    (error) => {
      assert.equal(error, undefined);
    }
  );

  assert.equal(req.validated.query.page, 2);
});

test("unsupported validation source is rejected", () => {
  assert.throws(
    () => validate(bodySchema, "headers"),
    TypeError
  );
});