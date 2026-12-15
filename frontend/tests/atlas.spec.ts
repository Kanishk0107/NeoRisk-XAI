import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  "overview",
  "predict",
  "analytics",
  "explainability",
  "methodology",
  "history",
  "about",
  "more",
];
test("all atlas views fit the supported viewports", async ({ page }) => {
  for (const width of [320, 360, 375, 390, 414, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    for (const view of pages) {
      await page.goto("/#" + view);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("main")).toHaveAttribute("id", "main");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        view + " at " + width,
      ).toBeLessThanOrEqual(width);
    }
  }
});
test("navigation, charts, controls and session estimates", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "0–27 days", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "0–27 days", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Model online" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .locator("main")
    .getByRole("button", { name: "New estimate" })
    .click();
  await page.locator("#input-dbwt").fill("100");
  await page.getByText("Review details", { exact: true }).click();
  await expect(
    page.getByText("Enter a valid birth weight between 200 and 8,000 grams."),
  ).toBeVisible();
  await page.locator("#input-dbwt").fill("750");
  await page.locator("#input-combgest").fill("25");
  await page.getByRole("button", { name: "Review details" }).click();
  await page.route("**/api/predict", (route) =>
    route.fulfill({ status: 503, json: { error: "Service unavailable" } }),
  );
  await page.getByRole("button", { name: "Calculate estimate" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "unavailable",
  );
  await page.unroute("**/api/predict");
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/api/predict") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Calculate estimate" }).click();
  const result = await (await response).json();
  expect(result.local_explanations).toHaveLength(6);
  await expect(
    page.getByText((result.risk_probability * 100).toFixed(2) + "%", {
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Inspect Raw API JSON/i }).click();
  await expect(page.locator("pre")).toContainText("local_explanations");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Session history" })
    .click();
  await page
    .locator("main button")
    .filter({ hasText: /Session Estimate/i })
    .first()
    .click();
  await expect(
    page.getByText("Estimated probability of neonatal timing"),
  ).toBeVisible();
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Model evaluation" })
    .click();
  for (const tab of ["Models", "Subgroups", "Figures"])
    await page.getByRole("button", { name: tab, exact: true }).click();
  await page.locator("button").filter({ hasText: "Enlarge" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Preferences & help" })
    .click();
  await page
    .getByRole("textbox", { name: "Local display name" })
    .fill("Atlas reader");
  await page.getByRole("button", { name: "Save Name" }).click();
  await page.getByRole("button", { name: /Reopen/ }).click();
  await page.getByRole("button", { name: "Return to workspace" }).click();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Atlas overview" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Atlas reader’s notebook" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("automated WCAG checks on each primary view", async ({ page }) => {
  for (const view of pages) {
    await page.goto("/#" + view);
    await expect(
      page.getByRole("button", { name: "Model online" }),
    ).toBeVisible();
    const findings = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect
      .soft(
        findings.violations.map((v) => ({
          rule: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
        view,
      )
      .toEqual([]);
  }
});

test("atlas introduction, reduced motion and installed icons", async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/#more");
  const splash=page.getByRole("dialog",{name:"Neonatal Risk Atlas"});
  await expect(splash).toBeVisible();
  await expect(splash.getByRole("button",{name:"Enter atlas"})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(splash).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"Preferences & help"})).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button",{name:"Replay atlas introduction"})).toBeVisible();
  await expect(splash).toHaveCount(0);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.getByRole("button",{name:"Replay atlas introduction"}).click();
  await expect(splash).toBeVisible();
  expect(await splash.locator("path").first().evaluate(el=>getComputedStyle(el).animationName)).toBe("none");
  await expect(splash).toHaveCount(0);
  for(const path of ["/favicon.ico","/icon.png","/apple-icon.png","/atlas-192.png","/atlas-512.png"]){
    const response=await page.request.get(path);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["content-type"]).toMatch(/^image\//);
  }
});
