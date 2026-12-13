import { Plus } from "lucide-react";

export function Accordion({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="group border-b border-line" open={defaultOpen}>
      <summary className="meta flex cursor-pointer list-none items-center justify-between py-4 text-[12px] text-bone [&::-webkit-details-marker]:hidden">
        {title}
        <Plus size={15} strokeWidth={1.5} className="transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <div className="pb-5 text-[15px] leading-relaxed text-bone/75">{children}</div>
    </details>
  );
}
