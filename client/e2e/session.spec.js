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

test(
  "logout is synchronized across browser tabs",
  async ({ context }) => {
    const tabA =
      await context.newPage();

    const tabB =
      await context.newPage();

    const registered =
      await context.request.post(
        `${API}/auth/register`,

        {
          headers,

          data: {
            name: "Session Test User",

            email:
              `${crypto.randomUUID()}@example.com`,

            password:
              "ExamplePassword123!",
          },
        }
      );

    expect(
      registered.status()
    ).toBe(201);

    await Promise.all([
      tabA.goto("/homepage"),

      tabB.goto("/homepage"),
    ]);

    await expect(tabA).toHaveURL(
      /\/homepage/
    );

    await expect(tabB).toHaveURL(
      /\/homepage/
    );

    await expect(
      tabA.getByRole("heading", {
        name: "My Resumes",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      tabB.getByRole("heading", {
        name: "My Resumes",
        exact: true,
      })
    ).toBeVisible();

    // Remove the server-side session
    // through the browser's API context.

    const logout =
      await context.request.post(
        `${API}/auth/logout`,
        { headers }
      );

    expect(
      logout.status()
    ).toBe(200);

    // Simulate the authService's
    // cross-tab notification.

    await tabA.evaluate(() => {
      localStorage.setItem(
        "resume-app:auth-event",

        JSON.stringify({
          type: "logout",

          id: crypto.randomUUID(),

          createdAt: Date.now(),
        })
      );
    });

    await expect(tabB).toHaveURL(
      /\/login(?:\?|$)/
    );
  }
);