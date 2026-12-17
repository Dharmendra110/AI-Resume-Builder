import { expect } from "@playwright/test";

import {
  createDefaultResume,
  createProject,
} from "../../src/constants/defaultResume.js";

const API = process.env.E2E_API_URL || "http://localhost:8138/api/v1";

const ORIGIN = process.env.E2E_BASE_URL || "http://localhost:4173";

const headers = {
  Origin: new URL(ORIGIN).origin,

  "X-CSRF-Token": "resume-app",
};

export function createPrintResume({
  template = "classic",

  long = false,
} = {}) {
  const resume = createDefaultResume("fresher");

  resume.title = "E2E PDF Resume";

  resume.template = template;

  resume.personalInfo = {
    ...resume.personalInfo,

    fullName: "Alex Johnson",

    jobTitle: "Software Developer",

    email: "alex@example.com",

    phone: "+91 90000 00000",
  };

  resume.summary =
    "Software developer with practical experience building React and Node.js applications.";

  resume.skills.technical = ["React", "Node.js", "MongoDB", "JavaScript"];

  resume.projects = Array.from(
    {
      length: long ? 8 : 1,
    },

    (_, index) => ({
      ...createProject(),

      title: `Example Project ${index + 1}`,

      technologies: ["React", "Node.js"],

      description: Array.from(
        {
          length: long ? 20 : 2,
        },

        (_, bullet) =>
          `Project ${index + 1} contribution ${bullet + 1}: Developed reusable application components with React and integrated REST API functionality.`,
      ).join("\n"),
    }),
  );

  if (long) {
    resume.customization = {
      ...resume.customization,

      fontSize: 13,

      lineHeight: 1.8,

      pageMargin: 20,
    };
  }

  return resume;
}

export async function registerAndCreate(page, resume) {
  const registered = await page.request.post(
    `${API}/auth/register`,

    {
      headers,

      data: {
        name: "PDF Test User",

        email: `pdf-${crypto.randomUUID()}@example.com`,

        password: "ExamplePassword123!",
      },
    },
  );

  expect(registered.status()).toBe(201);

  const registration = await registered.json();

  const ownerId = registration.data.user.id;

  const accountHeaders = {
    ...headers,

    "X-Expected-Account": ownerId,
  };

  const payload = structuredClone(resume);

  delete payload.schemaVersion;

  const created = await page.request.post(
    `${API}/resumes`,

    {
      headers: accountHeaders,

      data: payload,
    },
  );

  expect(created.status()).toBe(201);

  const { data: saved } = await created.json();

  return {
    resume: saved,

    async cleanup() {
      const latest = await page.request.get(`${API}/resumes/${saved.id}`);

      if (latest.ok()) {
        const { data } = await latest.json();

        await page.request.delete(
          `${API}/resumes/${saved.id}`,

          {
            headers: accountHeaders,

            data: {
              revision: data.revision,
            },
          },
        );
      }

      await page.request.post(
        `${API}/auth/logout`,

        {
          headers,
        },
      );
    },
  };
}

export async function openReadyResume(page, resume) {
  await page.goto(`/builderpage?id=${resume.id}&type=${resume.resumeType}`);

  const root = page.getByTestId("resume-print-root");

  await expect(root).toHaveAttribute(
    "data-pagination-status",
    "ready",

    {
      timeout: 30000,
    },
  );

  return root;
}
