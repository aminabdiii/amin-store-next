import type { Faq } from "@/lib/contracts";
import { FiChevronDown } from "react-icons/fi";

export default function QuestionAccordion({ question }: { question: Faq }) {
  return (
    <details className="group border-b">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-semibold">
        {question.title}
        <FiChevronDown className="shrink-0 group-open:rotate-180" />
      </summary>
      <p className="max-w-prose pb-6 leading-7 text-[var(--muted)]">{question.description}</p>
    </details>
  );
}
