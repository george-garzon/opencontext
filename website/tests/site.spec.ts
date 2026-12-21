import { test, expect } from "@playwright/test";

test("page loads without runtime errors and exports documentation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => getComputedStyle(document.body).fontFamily),
  ).toContain("OpenRunde");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your AI shouldremember.",
  );
  await expect(
    page.getByText("Interactive preview · sample data"),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Docs" })
    .click();
  await expect(page).toHaveURL(/\/docs\/$/);
  await expect(
    page.getByRole("heading", { name: "Build it on your Mac." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("Mac setup dialog supports keyboard dismissal and honest build commands", async ({
  page,
}) => {
  await page.goto("/");
  const cta = page.getByRole("button", {
    name: "Get OpenContext",
    exact: true,
  });
  await cta.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("pre")).toContainText(
    "./scripts/package.sh --universal",
  );
  await expect(dialog).toContainText("not notarized");
  await expect(
    dialog.getByRole("link", { name: "Download for Mac" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/george-garzon/opencontext/releases/latest/download/OpenContext.dmg",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(cta).toBeFocused();
});

test("sample memories search, project isolation, approval, and removal work", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "All memories", exact: true }).click();
  const search = page.getByRole("textbox", {
    name: "Search sample memories",
    exact: true,
  });
  await search.fill("PostgreSQL");
  await expect(page.locator(".all-memory-list .memory-row")).toHaveCount(1);
  await page.getByLabel("Sample project").selectOption("Beacon");
  await expect(page.locator(".all-memory-list")).toContainText(
    "Use UTC timestamps",
  );
  await expect(page.locator(".all-memory-list")).not.toContainText(
    "PostgreSQL",
  );
  await page.getByLabel("Sample project").selectOption("Aero");
  await page
    .getByRole("button", { name: "To review (2)", exact: true })
    .click();
  await page.locator(".all-memory-list .memory-row").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Proposed by Codex");
  await dialog.getByRole("button", { name: "Approve memory" }).click();
  await expect(
    page.getByRole("button", { name: "To review (1)", exact: true }),
  ).toBeVisible();
  await page.locator(".all-memory-list .memory-row").first().click();
  await dialog.getByRole("button", { name: "Remove sample" }).click();
  await expect(page.getByText("No matching memories")).toBeVisible();
  await search.fill("nonexistent");
  await expect(page.getByText("No matching memories")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".all-memory-list .memory-row")).toHaveCount(4);
  await page.reload();
  await page.getByRole("tab", { name: "All memories", exact: true }).click();
  await expect(page.locator(".all-memory-list .memory-row")).toHaveCount(5);
});

test("privacy, pause, settings, and native preview work", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Hide sample memory previews" })
    .click();
  await expect(
    page.locator(".recent-section .memory-row").first(),
  ).toContainText("Memory preview hidden");
  await expect(page.getByLabel("Sample project")).toHaveValue("Aero");
  await page
    .getByRole("button", { name: "Pause capture", exact: true })
    .click();
  await expect(page.getByText("Capture paused", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Preview settings" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "never connects to your local memory service",
  );
  await page
    .getByRole("button", {
      name: "Privacy mode Mask names and previews in the demo",
    })
    .click();
  await page.keyboard.press("Escape");
  await expect(
    page.locator(".recent-section .memory-row").first(),
  ).toContainText("semantic tokens");
  await page.getByRole("button", { name: "See the native app" }).click();
  await expect(page.getByRole("dialog").getByRole("img")).toBeVisible();
});

for (const width of [375, 768, 1440]) {
  test(`responsive layout at ${width}px and screenshot`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    expect(overflow).toBe(false);
    if (width === 375) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await expect(
        page
          .getByRole("navigation", { name: "Main navigation" })
          .getByRole("link", { name: "Features", exact: true }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Close navigation" }).click();
    }
    await page.screenshot({
      path: `test-results/home-${width}.png`,
      fullPage: true,
    });
  });
}

test("menu-bar header follows demo state and switches appearance", async ({
  page,
}) => {
  await page.goto("/");
  const header = page.locator(".site-header");
  await expect(
    header.getByRole("link", {
      name: "Open sample preview: 3 approved memories and 2 pending review",
    }),
  ).toBeVisible();
  await page.getByLabel("Sample project").selectOption("Beacon");
  await expect(
    header.getByRole("link", {
      name: "Open sample preview: 1 approved memories and 0 pending review",
    }),
  ).toBeVisible();
  await header
    .getByRole("button", { name: "Switch header to dark appearance" })
    .click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-appearance",
    "night",
  );
  await header
    .getByRole("button", { name: "Switch header to light appearance" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-appearance", "day");
});

test("closing CTA launches setup and grouped footer links navigate", async ({
  page,
}) => {
  await page.goto("/");
  const cta = page.locator(".closing-cta");
  await cta.getByRole("button", { name: "Get OpenContext for Mac" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Developer preview");
  await page.keyboard.press("Escape");
  const footer = page.getByRole("contentinfo");
  await expect(
    footer.getByRole("navigation", { name: "Footer navigation" }),
  ).toBeVisible();
  await expect(
    footer.getByRole("link", { name: "MIT license" }),
  ).toHaveAttribute("href", /LICENSE$/);
  await footer
    .getByRole("link", { name: "Documentation", exact: true })
    .click();
  await expect(page).toHaveURL(/\/docs\/$/);
  await expect(
    page.getByRole("heading", { name: "Build it on your Mac." }),
  ).toBeVisible();
});
