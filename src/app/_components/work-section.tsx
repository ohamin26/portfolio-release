import { cases } from "@/common/data/cases";
import { WorkCards } from "./work-cards";
import { DeviceStudy, PaymentFlow, ScadaFlow, TimingStudy } from "./work-figures";
import { eyebrow, folioLabel } from "./home-typography";

export function WorkSection() {
  const manufacturing = cases.find(({ slug }) => slug === "manufacturing-performance");
  return (
    <section className="scroll-mt-6" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="work-title" className={eyebrow}>
          <span className="sr-only">대표 작업</span><span aria-hidden="true">01  /  SELECTED WORK</span>
        </h2>
        <span className={`${folioLabel} text-muted-foreground home-narrow:text-[.58rem]`} aria-hidden="true">OH HAMIN  •  PORTFOLIO</span>
      </div>
      <WorkCards content={{
        "manufacturing-performance": {
          figure: (
            <div className="grid gap-3.5">
              <DeviceStudy />
              {manufacturing?.tabTiming && <TimingStudy timing={manufacturing.tabTiming} />}
            </div>
          ),
        },
        "payment-recovery": { figure: <PaymentFlow /> },
        "scada-interaction": {
          description: "사용자가 도면에서 도형이나 표의 셀을 고르면, 그 요소에 연결된 데이터가 대시보드에 표시됩니다. 선택한 요소의 연결 정보를 전달해 차트와 표가 같은 대상을 조회하도록 구현했습니다.",
          figure: <ScadaFlow />,
        },
      }} />
    </section>
  );
}
