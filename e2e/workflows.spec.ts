import { test, expect } from "@playwright/test";
test("homepage, catalog, areas, real photos and mobile nav", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator(".bold-hero")).toHaveCSS(
    "background-image",
    /hero-knoxville/,
  );
  const heroLoaded = await page.evaluate(async () => {
    const image = new Image();
    image.src = "./images/hero-knoxville.png";
    try {
      await image.decode();
      return image.naturalWidth > 0;
    } catch {
      return false;
    }
  });
  expect(heroLoaded).toBe(true);
  for (const width of [1440, 1024, 860, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(
    page.getByRole("heading", {
      name: /Professional.*Painting.*Home Maintenance/,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Deck board and framing repairs/ }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Services", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Search services" })
    .fill("gutter cleaning");
  await expect(
    page.getByRole("heading", { name: "Exterior Home Maintenance" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Interior Painting", exact: true }),
  ).toHaveCount(0);
  await page.goto("/#/service-areas");
  await page
    .getByRole("link", { name: /Strawberry Plains/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Strawberry Plains, Tennessee" }),
  ).toBeVisible();
  await page.goto("/#/projects");
  await page
    .getByRole("button", { name: "Commercial Services", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: /Parking space striping/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Parking space striping/ }).click();
  await expect(
    page.getByRole("heading", { name: "Parking space striping" }),
  ).toBeVisible();
  const image = page.locator(".project-image").first();
  await expect(image).toBeVisible();
  expect(
    await image.evaluate(
      (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("link", { name: "Services", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: /Care for every corner/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
test("public estimate leads persist and update in admin", async ({ page }) => {
  await page.goto("/#/estimate?service=commercial");
  await page
    .getByRole("button", { name: "Save demo estimate request" })
    .click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await page.getByLabel("Full name").fill("Jane Demo");
  await page.getByLabel("Email", { exact: false }).fill("jane@example.com");
  await page.getByLabel("Phone").fill("5551234567");
  await page.getByLabel("City or ZIP code").fill("Knoxville");
  await page
    .getByLabel("Project description")
    .fill("Demo parking stripe request.");
  await page
    .getByRole("button", { name: "Save demo estimate request" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Demo request saved." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View demo leads" }).click();
  await expect(page.getByText("Jane Demo", { exact: true })).toBeVisible();
  await page.getByLabel("Status for Jane Demo").selectOption("Quoted");
  await page.reload();
  await expect(page.getByLabel("Status for Jane Demo")).toHaveValue("Quoted");
});
test("gallery edit and publish works locally", async ({ page }) => {
  await page.goto("/#/admin/projects");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await page.getByLabel("Title", { exact: true }).fill("Deck repair test");
  await page.getByRole("button", { name: "Save project" }).click();
  await expect(
    page.getByRole("heading", { name: "Deck repair test" }),
  ).toBeVisible();
  await page.goto("/#/projects");
  await expect(
    page.getByRole("link", { name: /Deck repair test/ }),
  ).toBeVisible();
  await page.goto("/#/admin/projects");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await page
    .getByRole("checkbox", { name: "Published", exact: true })
    .uncheck();
  await page.getByRole("button", { name: "Save project" }).click();
  await page.goto("/#/projects");
  await expect(
    page.getByRole("link", { name: /Deck repair test/ }),
  ).toHaveCount(0);
});
test("estimate calculator, printing and job scheduling", async ({ page }) => {
  await page.goto("/#/admin/estimates");
  await page.getByRole("button", { name: "New estimate" }).click();
  await page.getByLabel("Customer", { exact: true }).fill("Demo Test");
  await page.getByLabel("Description 1").fill("Painting labor");
  await page.getByLabel("Qty").fill("3");
  await page.getByLabel("Rate ($)").fill("120");
  await page.getByLabel("Discount ($)").fill("10");
  await page.getByLabel("Tax (%)").fill("10");
  await expect(page.getByText("$385.00", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Save estimate" }).click();
  await expect(page.getByText("Demo Test", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Print Demo Test" }).click();
  await expect(
    page.getByRole("button", { name: "Print / Save PDF" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/#/admin/jobs");
  await page.getByRole("button", { name: "Schedule job" }).click();
  await page.getByLabel("Job title").fill("Demo painting");
  await page.getByLabel("Customer", { exact: true }).fill("Demo Test");
  await page.getByLabel("Date", { exact: true }).fill("2027-01-20");
  await page.getByRole("button", { name: "Save job" }).click();
  await expect(page.getByText("Demo painting")).toBeVisible();
  await page.goto("/#/admin");
  await expect(page.getByText("Active jobs", { exact: true })).toBeVisible();
});
