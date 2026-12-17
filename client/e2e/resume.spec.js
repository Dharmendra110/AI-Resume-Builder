import {
  test,
  expect,
} from "@playwright/test";

const API =
  process.env.E2E_API_URL ||
  "http://localhost:8138/api/v1";

const headers = {
  Origin: "http://localhost:4173",
  "X-CSRF-Token": "resume-app",
};

test("create, edit and analyze a resume", async ({
  page,
}) => {
  const email =
    `e2e-${crypto.randomUUID()}@example.com`;

  const registered =
    await page.request.post(
      `${API}/auth/register`,
      {
        headers,

        data: {
          name: "E2E Candidate",

          email,

          password:
            "ExamplePassword123!",
        },
      }
    );

  expect(registered.status())
    .toBe(201);

  const created =
    await page.request.post(
      `${API}/resumes`,
      {
        headers,

        data: {
          title: "E2E Developer Resume",

          resumeType: "fresher",

          personalInfo: {
            fullName: "E2E Candidate",
            jobTitle: "React Developer",
          },

          skills: {
            technical: [
              "React",
              "JavaScript",
              "Node.js",
            ],
          },
        },
      }
    );

  expect(created.status()).toBe(201);

  const { data: resume } =
    await created.json();

  try {
    await page.goto(
      `/builderpage?id=${resume.id}`
    );

    await expect(
      page.getByTestId(
        "resume-builder"
      )
    ).toBeVisible();

    const updated =
      await page.request.patch(
        `${API}/resumes/${resume.id}`,
        {
          headers,

          data: {
            revision: resume.revision,

            summary:
              "Developer with practical React and JavaScript project experience.",
          },
        }
      );

    expect(updated.status()).toBe(200);

    await page.goto(
      `/ats?id=${resume.id}`
    );

    await expect(
      page.getByRole("heading", {
        name: "ATS Analyzer",
        exact: true,
      })
    ).toBeVisible();

    await page
      .getByLabel(/job description/i)
      .fill(
        "Required: React, JavaScript and Node.js."
      );

    await page
      .getByRole("button", {
        name: "Analyze Resume",
      })
      .click();

    await expect(
      page.getByTestId("ats-score")
    ).toBeVisible();

    await expect(
      page.getByText("Matched Keywords", {
        exact: false,
      })
    ).toBeVisible();

  } finally {
    const latest =
      await page.request.get(
        `${API}/resumes/${resume.id}`
      );

    if (latest.ok()) {
      const { data } =
        await latest.json();

      await page.request.delete(
        `${API}/resumes/${resume.id}`,
        {
          headers,

          data: {
            revision: data.revision,
          },
        }
      );
    }
  }
});