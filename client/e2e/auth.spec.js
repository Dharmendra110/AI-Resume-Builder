import {
  test,
  expect,
} from "@playwright/test";

test("landing page loads", async ({ page }) => {
  page.on("pageerror", (error) => {
    console.error("[PAGE ERROR]", error.stack);
  });

  page.on("console", (message) => {
    if (message.type() === "error") {
      console.error("[BROWSER ERROR]", message.text());
    }
  });

  page.on("requestfailed", (request) => {
    console.error(
      "[REQUEST FAILED]",
      request.url(),
      request.failure()?.errorText,
    );
  });

  await page.goto("/");

  await expect(page).toHaveTitle(/resume/i);

  await expect(
    page.getByRole("heading", {
      name: /Build a resume that/i,
    }),
  ).toBeVisible();
});

test("guest cannot access dashboard", async ({
  page,
}) => {
  await page.goto("/homepage");

  await expect(page).toHaveURL(
    /\/login(?:\?|$)/
  );
});

test("guest cannot access ATS analyzer", async ({
  page,
}) => {
  await page.goto("/ats");

  await expect(page).toHaveURL(
    /\/login(?:\?|$)/
  );
});

test("user can register", async ({
  page,
}) => {
  await page.goto("/register");

  const email =
    `e2e-${crypto.randomUUID()}@example.com`;

  await page
    .getByLabel(/full name|name/i)
    .first()
    .fill("E2E Test User");

  await page
    .getByLabel(/email/i)
    .first()
    .fill(email);

  await page
    .getByLabel(/^password$/i)
    .fill("ExamplePassword123!");

  const confirmPassword =
    page.getByLabel(/confirm password/i);

  if (await confirmPassword.count()) {
    await confirmPassword.fill(
      "ExamplePassword123!"
    );
  }

  await page
    .getByRole("button", {
      name: /create account|register|sign up/i,
    })
    .click();

  await expect(page).toHaveURL(
    /\/homepage(?:\?|$)/
  );

  const cookies =
    await page.context().cookies();

  expect(
    cookies.some(cookie =>
      cookie.name === "resume_access" &&
      cookie.httpOnly
    )
  ).toBeTruthy();
});