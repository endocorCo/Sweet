import Link from "next/link";
import { cx } from "@/lib/format";

export function SectionHeading({
  index,
  title,
  kicker,
  href,
  hrefLabel = "Ver todo",
  className,
}: {
  index?: string;
  title: string;
  kicker?: string;
  href?: string;
  hrefLabel?: string;
  className?: string;
}) {
  return (
    <div className={cx("flex items-end justify-between gap-6 border-b border-line pb-4", className)}>
      <div className="flex items-end gap-4 md:gap-6">
        {index && <span className="meta pb-1 text-smoke">{index}</span>}
        <h2 className="display text-[44px] sm:text-6xl md:text-7xl">{title}</h2>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 pb-1 text-right">
        {kicker && <p className="meta hidden text-smoke md:block">{kicker}</p>}
        {href && (
          <Link href={href} className="meta link-underline text-bone">
            {hrefLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
