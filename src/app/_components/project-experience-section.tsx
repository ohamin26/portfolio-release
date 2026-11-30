import Link from "next/link";
import { projectExperiences } from "../_content/project-experience";
import { bodyCopy, sectionTitle } from "./home-typography";

export function ProjectExperienceSection() {
  return (
    <section className="mt-[clamp(40px,6vw,84px)] bg-background" id="project-experience" aria-labelledby="project-experience-title">
      <h2 className="mb-5 text-[clamp(1.75rem,2.75vw,2.55rem)] font-bold tracking-[-.05em]" id="project-experience-title">
        프로젝트 경험
      </h2>
      <ul className="divide-y divide-border border-y border-border" role="list">
        {projectExperiences.map((project) => (
          <li className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-8 gap-y-3 py-[clamp(20px,3vw,36px)] home-stack:grid-cols-1" key={project.caseSlug}>
            <div className="flex flex-col gap-1">
              <h3 className={sectionTitle} lang="en">{project.name}</h3>
              <p className="text-sm tabular-nums text-muted-foreground not-home-stack:order-first">{project.period}</p>
              <p className="text-sm text-muted-foreground">{project.field}</p>
            </div>
            <div>
              <p className={bodyCopy}>{project.contribution}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                <strong className="font-semibold text-foreground">주요 기술</strong> · {project.technologies}
              </p>
              <Link className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4" href={`/work/${project.caseSlug}`}>
                {project.caseLink}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
