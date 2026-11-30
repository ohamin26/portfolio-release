import { expect, test } from "@playwright/test";
import { cases } from "@/common/data/cases";
import { tabThroughLinks } from "./helpers/keyboard";

test.beforeEach(async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
});

test("모바일 첫 화면의 소개에서 대표 작업과 프로젝트 경험, AI 작업 방식을 지나 연락으로 이동한다", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const profile = page.locator("#profile");
  const title = profile.getByRole("heading", { level: 1 });
  await expect(title).toContainText("오하민");
  await expect(title).toBeInViewport();
  const sections = page.locator("#profile, #work, #project-experience, #method, #contact");
  expect(await sections.evaluateAll((nodes) => nodes.map(({ id }) => id)))
    .toEqual(["profile", "work", "project-experience", "method", "contact"]);
  await expect(page.locator("#method")).toContainText("에이전트");
  await page.getByRole("navigation", { name: "주요 탐색" }).getByRole("link", { name: "연락", exact: true }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact").getByRole("link", { name: "LinkedIn에서 연락하기" })).toBeInViewport();
});

test("헤더 로고는 별도 포커스를 받지 않고 프로필 도해는 좁은 화면에서 숨겨진다", async ({ page }) => {
  const header = page.getByRole("banner");
  const profileLink = header.getByRole("link", { name: "오하민", exact: true });
  await expect(profileLink).toHaveAttribute("href", "#profile");
  await profileLink.focus();
  await page.keyboard.press("Tab");
  await expect(header.getByRole("link", { name: "대표 작업", exact: true })).toBeFocused();

  const caption = page.getByText("하나의 규칙, 여러 화면", { exact: true });
  await page.setViewportSize({ width: 1280, height: 850 });
  await expect(caption).toBeVisible();
  await page.setViewportSize({ width: 390, height: 850 });
  await expect(caption).toBeHidden();
});

test("프로필의 대표 작업 링크를 키보드로 열면 대표 작업 영역으로 이동한다", async ({ page }) => {
  const link = page.locator("#profile").getByRole("link", { name: "대표 작업 보기", exact: true });
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator("#work")).toBeFocused();
  await expect(page.locator("#work")).toBeInViewport();
});

test("첫 탭의 건너뛰기 링크가 본문으로 포커스를 옮긴다", { tag: "@cross-browser" }, async ({ page }) => {
  await page.keyboard.press("Tab");
  const skip = page.locator('a[href="#main-content"]');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("일하는 방식의 두 단락을 읽고 키보드로 포트폴리오 저장소 링크에 도달한다", { tag: "@cross-browser" }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.getByRole("navigation", { name: "주요 탐색" }).getByRole("link", { name: "일하는 방식" }).press("Enter");
  const method = page.getByRole("region", { name: "AI 에이전트와 일하는 방식" });
  await expect(method.getByRole("paragraph")).toHaveText([
    /어떤 동작은 그대로 지켜야 하는지 문서에 적습니다/,
    /탭이 표시됐음을 감지한 시점과 화면이 다 그려진 시점/,
  ]);
  await tabThroughLinks(page);
  const repository = method.getByRole("link", { name: "이 포트폴리오의 GitHub 저장소 보기", exact: true });
  await expect(repository).toBeFocused();
  await expect(repository).toBeInViewport();
  await expect(repository).toHaveAttribute("href", "https://github.com/ohamin26/portfolio-release");
});

test("프로필과 연락 영역이 같은 LinkedIn 프로필로 연결된다", async ({ page }) => {
  for (const [section, name] of [["profile", "LinkedIn"], ["contact", "LinkedIn에서 연락하기"]]) {
    const link = page.locator(`#${section}`).getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "https://www.linkedin.com/in/ohamin/");
  }
});

for (const width of [390, 1280]) {
  test(`${width}px 홈은 첫 사례 소개만 펼친다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const profileLabel = page.locator("#profile").getByText(/^PROFILE\s*\//);
    await expect(profileLabel).toHaveText("PROFILE / OH HAMIN");
    const rows = page.locator("#work").getByRole("article");
    await expect(rows).toHaveCount(cases.length);
    for (const [index, item] of cases.entries()) {
      const row = rows.nth(index);
      const title = row.getByRole("heading", { level: 3 }).getByRole("button", { name: item.title, exact: true });
      await expect(title).toBeVisible();
      await expect(title).toHaveAttribute("aria-expanded", String(index === 0));
      await expect(title).toHaveAttribute("aria-controls", /\S/);
      const panelId = await title.getAttribute("aria-controls");
      const panel = row.locator(`[id="${panelId}"]`);
      await expect(panel).toHaveCount(1);
      const detail = panel.getByRole("link", { name: /상세 보기/ });
      if (index === 0) {
        await expect(panel).toBeVisible();
        await expect(detail).toBeVisible();
      } else {
        await expect(panel).toBeHidden();
        await expect(detail).toHaveCount(0);
      }
    }
  });
}

test("한 사례를 펴면 이전 소개가 닫히고 같은 제목을 다시 누르면 이동 없이 접힌다", async ({ page }) => {
  const work = page.locator("#work");
  const first = work.getByRole("button", { name: cases[0].title, exact: true });
  const second = work.getByRole("button", { name: cases[1].title, exact: true });
  const payment = work.getByRole("article").filter({
    has: page.getByRole("button", { name: cases[1].title, exact: true }),
  });

  await second.click();
  await expect(page).toHaveURL("/");
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(work.getByRole("link", { name: /상세 보기/ })).toHaveCount(1);
  await expect(payment).toContainText("선주문 취소");
  await expect(payment).toContainText("주문 완료");

  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "false");
  await expect(work.getByRole("link", { name: /상세 보기/ })).toHaveCount(0);
  await expect(page).toHaveURL("/");
});

test("직접 대표 작업 해시 주소를 열면 첫 카드가 기본으로 펼쳐진다", async ({ page }) => {
  await page.goto("/#work");
  const work = page.locator("#work");
  await expect(work).toBeInViewport();
  await expect(work.getByRole("button", { name: cases[0].title })).toHaveAttribute("aria-expanded", "true");
  await expect(work.getByRole("button", { name: cases[1].title })).toHaveAttribute("aria-expanded", "false");
  await expect(work.getByRole("button", { name: cases[2].title })).toHaveAttribute("aria-expanded", "false");
});

for (const width of [320, 1280]) {
  test(`${width}px에서 후속 사례의 기여와 실패·선택 흐름을 읽는다`, { tag: "@cross-browser" }, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const work = page.locator("#work");
    const [payment, scada] = cases.slice(1);
    for (const item of [payment, scada]) {
      const card = work.getByRole("article").filter({
        has: page.getByRole("button", { name: item.title, exact: true }),
      });
      const title = card.getByRole("button", { name: item.title, exact: true });
      await title.press("Enter");
      await expect(page).toHaveURL("/");
      await expect(title).toHaveAttribute("aria-expanded", "true");
      await expect(card.getByRole("link", { name: /상세 보기/ })).toBeVisible();

      const figure = card.getByRole("figure");
      await expect(figure).toBeVisible();
      const description = card.getByRole("paragraph");
      if (item === payment) {
        await expect(description).toHaveText(/승인 전 검증이 실패하면 선주문 취소를 요청하고, 승인 후 주문 완료에 실패하면 오류를 안내/);
        await expect(figure.getByRole("term")).toHaveText(["승인 전 검증 실패", "승인 후 주문 완료 실패"]);
        await expect(figure.getByRole("definition")).toHaveText([/선주문 취소 요청$/, /오류 안내$/]);
        const terms = figure.getByRole("term");
        const before = (await terms.first().boundingBox())!;
        const after = (await terms.last().boundingBox())!;
        if (width === 320) {
          expect(after.y).toBeGreaterThan(before.y);
        } else {
          expect(after.x).toBeGreaterThan(before.x);
          expect(after.y).toBe(before.y);
        }
      } else {
        await expect(description).toHaveText(/도형이나 표의 셀을 고르면.+표시됩니다\. 선택한 요소의 연결 정보를 전달해.+같은 대상을 조회하도록 구현했습니다\./);
        await expect(figure.getByRole("listitem")).toHaveText([
          /^도면 요소 선택/, /^연결 정보 전달/, "차트·표의 조회 대상 변경",
        ]);
        if (width === 1280) {
          const lines = await description.evaluate((element) => {
            const range = new Range();
            range.selectNodeContents(element);
            return new Set(Array.from(range.getClientRects(), ({ top }) => top)).size;
          });
          expect(lines).toBeGreaterThanOrEqual(2);
          expect(lines).toBeLessThanOrEqual(3);
        }
      }
      expect(await figure.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect();
        const { scrollWidth, clientWidth } = document.documentElement;
        const range = new Range();
        range.selectNodeContents(element);
        return left >= 0 && right <= clientWidth && scrollWidth <= clientWidth
          && Array.from(range.getClientRects()).every((rect) => rect.left >= left && rect.right <= right);
      })).toBe(true);
    }
  });
}

test("홈의 기기 비교는 모바일에서 표 다음에 터치 예시를, 데스크톱에서는 두 예시를 나란히 보여준다", async ({ page }) => {
  const work = page.locator("#work");
  const table = work.getByRole("table", { name: "자재 불출", exact: true });
  const touch = work.getByText("현장 입력", { exact: true });
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    const desktopBox = (await table.boundingBox())!;
    const touchBox = (await touch.boundingBox())!;
    if (width === 390) {
      expect(touchBox.y).toBeGreaterThanOrEqual(desktopBox.y + desktopBox.height);
    } else {
      expect(touchBox.x).toBeGreaterThanOrEqual(desktopBox.x + desktopBox.width);
      expect(touchBox.y).toBeLessThan(desktopBox.y + desktopBox.height);
    }
  }
});

for (const width of [320, 390, 768, 1440]) {
  test(`${width}px에서 소개 문장을 새 줄로 구분하고 가로 스크롤 없이 홈을 읽는다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    expect(await page.locator("#profile-title + p").innerText()).toBe([
      "누구에게나 망설임 없이 보여줄 수 있는 서비스를 만듭니다.",
      "단순히 동작하는 것에 만족하지 않고, 더 나은 방법을 고민합니다.",
    ].join("\n"));
    expect(await page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      return scrollWidth <= clientWidth;
    })).toBe(true);
    await expect(page.locator("#contact").getByRole("link", { name: /LinkedIn/i })).toBeVisible();
  });
}

const projectCases = [
  ["Preci MES", "탭 전환 성능 개선 읽기", "manufacturing-performance"],
  ["OilTime", "결제 실패 대응 읽기", "payment-recovery"],
  ["SCADA", "도면과 차트 연동 읽기", "scada-interaction"],
];

for (const width of [1280, 390, 320]) {
  test(`${width}px에서 세 프로젝트와 사례 링크를 읽는다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const section = page.getByRole("region", { name: "프로젝트 경험" });
    const rows = section.getByRole("listitem");
    await expect(rows.getByRole("heading", { level: 3 })).toHaveText(projectCases.map(([name]) => name));
    for (const [index, [, label, slug]] of projectCases.entries()) {
      const row = rows.nth(index);
      const link = row.getByRole("link", { name: label, exact: true });
      await expect(row.getByRole("link")).toHaveCount(1);
      await expect(link).toHaveAttribute("href", `/work/${slug}`);
      const heading = row.getByRole("heading", { level: 3 });
      const [period, field, contribution, technologies] = await row.getByRole("paragraph").all();
      await expect(period).toHaveText(/^20\d{2}\.\d{2} – (현재|20\d{2}\.\d{2})$/);
      await expect(field).toBeVisible();
      await expect(contribution).toBeVisible();
      await expect(technologies).toContainText("주요 기술");

      const nameBox = await heading.boundingBox();
      const periodBox = await period.boundingBox();
      const fieldBox = await field.boundingBox();
      const contributionBox = await contribution.boundingBox();
      if (!nameBox || !periodBox || !fieldBox || !contributionBox) {
        throw new Error("프로젝트 행의 배치를 읽을 수 없습니다.");
      }
      if (width === 1280) {
        expect(periodBox.y).toBeLessThan(nameBox.y);
        expect(contributionBox.x).toBeGreaterThan(nameBox.x);
      } else {
        expect(nameBox.y).toBeLessThan(periodBox.y);
        expect(fieldBox.y + fieldBox.height).toBeLessThanOrEqual(contributionBox.y);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("프로젝트 사례 링크만 탭으로 순회하고 Enter로 각 상세를 연다", { tag: "@cross-browser" }, async ({ page }) => {
  const section = page.getByRole("region", { name: "프로젝트 경험" });
  const lastWorkTitle = page.locator("#work").getByRole("button", { name: cases[2].title, exact: true });
  for (const [index, [, label, slug]] of projectCases.entries()) {
    await lastWorkTitle.focus();
    for (const [, precedingLabel] of projectCases.slice(0, index + 1)) {
      await tabThroughLinks(page);
      await expect(section.getByRole("link", { name: precedingLabel, exact: true })).toBeFocused();
    }
    const link = section.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveCSS("outline-style", "solid");
    await expect(link).toHaveCSS("outline-width", "2px");
    if (index === projectCases.length - 1) {
      await tabThroughLinks(page);
      await expect(page.locator("#method").getByRole("link")).toBeFocused();
      await link.focus();
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`/work/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cases[index].title);
    await page.goto("/");
  }
});
