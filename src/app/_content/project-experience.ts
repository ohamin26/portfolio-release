import type { PortfolioCase } from "@/common/data/cases";

type ProjectExperience = {
  name: string;
  period: string;
  field: string;
  contribution: string;
  technologies: string;
  caseSlug: PortfolioCase["slug"];
  caseLink: string;
};

export const projectExperiences = [
  {
    name: "Preci MES",
    period: "2026.06 – 현재",
    field: "B2B SaaS 제조 관리 솔루션",
    contribution: "웹·키오스크·태블릿에서 따로 구현하던 기능을 하나의 업무 단위로 묶어, 기기가 달라도 같은 로직을 재사용할 수 있도록 구조를 바꿨습니다. 고객사마다 다른 디자인도 컴포넌트를 복제하지 않고 적용할 수 있도록 설계했습니다.",
    technologies: "React · Next.js · TypeScript · Turborepo",
    caseSlug: "manufacturing-performance",
    caseLink: "탭 전환 성능 개선 읽기",
  },
  {
    name: "OilTime",
    period: "2025.12 – 2026.06",
    field: "자동차 정비·커머스 플랫폼",
    contribution: "자동차 정비 서비스를 웹과 iOS·Android 앱으로 개발했습니다. 앱 안에서 웹 화면과 네이티브 화면 사이를 오가는 흐름을 구현했고, 앱스토어 배포와 웹 서비스의 빌드·배포 자동화까지 담당했습니다.",
    technologies: "Next.js · React Native (Expo) · Jenkins",
    caseSlug: "payment-recovery",
    caseLink: "결제 실패 대응 읽기",
  },
  {
    name: "SCADA",
    period: "2025.02 – 2025.12",
    field: "산업용 모니터링·데이터 시각화 플랫폼",
    contribution: "사용자가 설비 데이터를 원하는 형태로 살펴볼 수 있도록 대시보드의 차트 14종과 테이블 2종을 개선했습니다. 표시 옵션을 바꾸고 미리보기로 확인한 구성이 실제 대시보드에도 반영되도록 설정과 렌더링을 다듬었습니다.",
    technologies: "Angular · RxJS · Highcharts · JointJS",
    caseSlug: "scada-interaction",
    caseLink: "도면과 차트 연동 읽기",
  },
] satisfies readonly ProjectExperience[];
