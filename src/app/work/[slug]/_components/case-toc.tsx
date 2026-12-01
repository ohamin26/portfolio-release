type ChapterLink = { id: string; label: string };

export function CaseToc({ chapters }: { chapters: readonly ChapterLink[] }) {
  return (
    <nav aria-labelledby="case-toc-title" className="mt-8">
      <p id="case-toc-title" className="font-semibold">이 페이지 목차</p>
      <ul className="mt-1 flex flex-wrap gap-x-4">
        {chapters.map(({ id, label }) => (
          <li key={id} className="min-w-0 max-w-full">
            <a href={`#${id}`} className="inline-flex min-h-11 items-center px-1 py-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
