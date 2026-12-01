import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { tabThroughLinks } from "./helpers/keyboard";

const cases = [
  {
    slug: "manufacturing-performance",
    chapters: [
      { label: "화면 구조", id: "architecture-title", title: "같은 업무 로직, 기기에 맞는 화면" },
      { label: "탭 전환 성능", id: "performance-title", title: "입력은 남기고, 숨은 탭 렌더링은 줄이고" },
    ],
  },
  {
    slug: "payment-recovery",
    chapters: [
      { label: "구매 수량 확인", id: "purchase-policy-title", title: "담을 때와 주문할 때, 살 수 있는 수량이 달라진다면" },
      { label: "결제와 주문 확정", id: "checkout-flow-title", title: "결제 승인과 주문 확정은 다른 단계입니다" },
    ],
  },
  {
    slug: "scada-interaction",
    chapters: [
      { label: "도면과 차트 연동", id: "scada-study-title", title: "도면과 차트가 같은 지점을 바라보도록" },
    ],
  },
];

const tocName = "이 페이지 목차";
const timeout = 2000;

async function visibleToc(page: Page) {
  const toc = page.getByRole("navigation", { name: tocName, exact: true });
  await expect(toc, "사례 소개 뒤에 '이 페이지 목차' 탐색 영역이 있어야 한다").toBeVisible({ timeout });
  await expect(toc.getByText(tocName, { exact: true })).toBeVisible({ timeout });
  return toc;
}

for (const { slug, chapters } of cases) {
  test(`${slug}: 소개 뒤 목차에는 실제 장만 본문 순서대로 나온다`, async ({ page }) => {
    await page.goto(`/work/${slug}`);
    const toc = await visibleToc(page);
    const main = page.getByRole("main");
    const links = toc.getByRole("link");
    await expect(links).toHaveText(chapters.map(({ label }) => label), { timeout });
    await expect(main.getByRole("heading", { level: 2 })).toHaveText(chapters.map(({ title }) => title), { timeout });

    const intro = main.getByText("작업 범위", { exact: true });
    const tocTitle = toc.getByText(tocName, { exact: true });
    const firstChapter = main.getByRole("heading", { level: 2, name: chapters[0].title, exact: true });
    await expect(intro.or(tocTitle).or(firstChapter)).toHaveText(
      ["작업 범위", tocName, chapters[0].title],
      { timeout },
    );

    for (const [index, { id, title }] of chapters.entries()) {
      await expect(links.nth(index)).toHaveAttribute("href", `#${id}`);
      const heading = main.getByRole("heading", { level: 2, name: title, exact: true });
      await expect(heading).toBeVisible({ timeout });
      await expect(heading).toHaveAttribute("id", id);
    }
  });
}

test.describe("JavaScript를 끈 경우", () => {
  test.use({ javaScriptEnabled: false });

  test("목차 키보드 Tab과 Enter로 선택한 장 제목을 표시하고 포커스를 옮긴다", { tag: "@cross-browser" }, async ({ page }) => {
    const { slug, chapters } = cases[0];
    const path = `/work/${slug}`;
    await page.goto(path);
    const toc = await visibleToc(page);

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "본문 바로가기", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    for (const { label } of chapters) {
      await tabThroughLinks(page);
      await expect(toc.getByRole("link", { name: label, exact: true })).toBeFocused({ timeout });
    }
    await page.keyboard.press("Enter");

    const { id, title } = chapters[1];
    const heading = page.getByRole("heading", { level: 2, name: title, exact: true });
    await expect(page).toHaveURL(`${path}#${id}`);
    await expect(heading).toBeFocused({ timeout });
    await expect(heading).toBeInViewport({ timeout });
  });
});

test.describe("작은 터치 화면", () => {
  test.use({ viewport: { width: 320, height: 812 }, hasTouch: true });

  test("장이 하나인 사례도 목차 링크를 탭하면 해당 제목에 포커스가 이동한다", async ({ page }) => {
    const { slug, chapters: [{ id, label, title }] } = cases[2];
    const path = `/work/${slug}`;
    await page.goto(path);
    const toc = await visibleToc(page);
    await toc.getByRole("link", { name: label, exact: true }).tap({ timeout });

    const heading = page.getByRole("heading", { level: 2, name: title, exact: true });
    await expect(page).toHaveURL(`${path}#${id}`);
    await expect(heading).toBeFocused({ timeout });
    await expect(heading).toBeInViewport({ timeout });
  });
});
