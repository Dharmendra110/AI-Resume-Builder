import test from "node:test";

import assert from "node:assert/strict";

import {
  ENDPOINTS,
  API_BASE_URL,
} from "../src/services/endpoint.js";

import {
  FORM_LIMITS,
} from "../src/constants/formOptions.js";

import {
  createDefaultResume,
} from "../src/constants/defaultResume.js";

import {
  normalizeResume,
} from "../src/utils/normalizeResume.js";

import {
  getEditorPayload,
} from "../src/services/resumeService.js";

import {
  DATABASE_LIMITS,
} from "../../server/src/constants/database.js";

import {
  AI_TASK_VALUES,
} from "../../server/src/constants/aiTasks.js";

import {
  AI_TASKS,
} from "../src/constants/aiTasks.js";


test(
  "all AI endpoints are configured",
  () => {
    for (
      const key of [
        "AI_TASKS",
        "AI_PROVIDERS",
        "AI_QUOTA",
        "AI_HEALTH",
        "ANALYZE",
        "IMPROVE_TEXT",
      ]
    ) {
      assert.equal(
        typeof ENDPOINTS[key],
        "string"
      );

      assert.ok(
        ENDPOINTS[key].startsWith(
          API_BASE_URL
        )
      );
    }
  }
);


test(
  "frontend and backend text limits match",
  () => {
    assert.equal(
      FORM_LIMITS.summaryLength,
      DATABASE_LIMITS.summary
    );

    assert.equal(
      FORM_LIMITS.descriptionLength,
      DATABASE_LIMITS.description
    );

    assert.equal(
      FORM_LIMITS.urlLength,
      DATABASE_LIMITS.url
    );
  }
);


test(
  "every frontend AI task is supported by backend",
  () => {
    for (const task of AI_TASKS) {
      assert.ok(
        AI_TASK_VALUES.includes(task.id),

        `Unsupported task: ${task.id}`
      );
    }
  }
);


test(
  "normalization preserves resume identity",
  () => {
    const resume =
      createDefaultResume("fresher");

    const normalized =
      normalizeResume(resume);

    assert.equal(
      normalized.id,
      resume.id
    );
  }
);


test(
  "editor payload excludes protected metadata",
  () => {
    const resume = {
      ...createDefaultResume(),

      userId: "protected-owner",

      revision: 5,

      serverId: "internal-id",

      isFavorite: true,
    };

    const payload =
      getEditorPayload(resume);

    assert.equal(
      Object.hasOwn(
        payload,
        "userId"
      ),
      false
    );

    assert.equal(
      Object.hasOwn(
        payload,
        "revision"
      ),
      false
    );

    assert.equal(
      Object.hasOwn(
        payload,
        "serverId"
      ),
      false
    );

    assert.equal(
      Object.hasOwn(
        payload,
        "isFavorite"
      ),
      false
    );
  }
);


test(
  "resume ID is encoded in endpoint",
  () => {
    assert.equal(
      ENDPOINTS.RESUME_BY_ID("a/b"),

      `${API_BASE_URL}/resumes/a%2Fb`
    );
  }
);