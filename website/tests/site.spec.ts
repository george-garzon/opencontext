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
    page.getByRole("img", { name: /OpenContext menu bar panel/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "The OpenContext panel in dark mode" }),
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

test("header switches appearance", async ({ page }) => {
  await page.goto("/");
  const header = page.locator(".site-header");
  await header
    .getByRole("button", { name: "Switch to dark appearance" })
    .click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-appearance",
    "night",
  );
  await header
    .getByRole("button", { name: "Switch to light appearance" })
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
