import { expect, test } from "@playwright/test"
import { setupTimelineBenchmark } from "../performance/timeline/session-timeline-benchmark.fixture"

test("expands the user message directory and jumps from the navigation rail", async ({ page }) => {
  await setupTimelineBenchmark(page, { historyTurns: 12, eventBatch: 1 })

  const markers = page.locator('[data-slot="message-navigation-marker"]')
  await expect(markers).toHaveCount(13)
  const rail = page.locator('[data-slot="message-navigation-rail"]')
  const collapsed = await rail.boundingBox()
  expect(collapsed?.width).toBeCloseTo(34, 0)
  const markerBoxes = await markers.evaluateAll((elements) =>
    elements.slice(0, 2).map((element) => element.getBoundingClientRect().toJSON()),
  )
  expect(markerBoxes[1]!.y - markerBoxes[0]!.y).toBeCloseTo(30, 0)
  const timeline = await rail.locator("..").boundingBox()
  expect((collapsed?.y ?? 0) + (collapsed?.height ?? 0) / 2).toBeCloseTo(
    (timeline?.y ?? 0) + (timeline?.height ?? 0) / 2,
    0,
  )

  await rail.hover()
  await expect.poll(async () => (await rail.boundingBox())?.width).toBeCloseTo(240, 0)
  await expect(markers.first()).toContainText("Historical prompt 0")
  await expect(markers.last()).toContainText("Please edit the file.")

  const first = markers.first()
  await first.click()
  await expect(page).toHaveURL(/#message-msg_0000_0000_a_user$/)
  await expect(page.locator("#message-msg_0000_0000_a_user")).toBeInViewport()
})
