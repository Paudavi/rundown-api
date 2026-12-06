import { test, expect } from "@playwright/test";


test("a producer marks a story as READY", async ({ page, request }) => {
    const title = `Weather ${Date.now()}`;
    await request.post("/stories", { data: { title, durationSec: 60 } });

    await page.goto("/");
    const story = page.getByTestId("story").filter({ hasText: title });
    await expect(story.getByTestId("status")).toHaveText("DRAFT");

    await story.getByRole("button", { name: "Mark READY" }).click();
    await expect(story.getByTestId("status")).toHaveText("READY");
});