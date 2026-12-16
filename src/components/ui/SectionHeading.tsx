import { clsx } from "clsx";
import { LineReveal, Parallax, Reveal } from "./Reveal";

type SectionHeadingProps = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  index?: string;
  meta?: string;
  align?: "start" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  index,
  meta,
  align = "start",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={clsx(
        "relative flex flex-col gap-4",
        centered ? "items-center text-center" : "items-start text-right",
        className,
      )}
    >
      <div
        aria-hidden
        className={clsx(
          "pointer-events-none absolute -top-14 select-none",
          centered ? "left-1/2 -translate-x-1/2" : "-right-3",
        )}
      >
        <Parallax speed={0.05}>
          <span className="block text-[7.5rem] font-semibold leading-none text-gold/[0.055]">
            {index ?? ""}
          </span>
        </Parallax>
      </div>
      <span
        aria-hidden
        className={clsx(
          "pointer-events-none absolute -top-28 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.11),transparent_70%)] blur-2xl",
          centered ? "left-1/2 -translate-x-1/2" : "right-0",
        )}
      />
      <Reveal y={20}>
        <span className="flex items-center gap-3">
          {index ? <span className="tag-index num">{index}</span> : null}
          <span className="inline-block h-px w-9 bg-gradient-to-l from-gold/70 to-transparent" />
          <span className="tag">{eyebrow}</span>
        </span>
      </Reveal>
      <h2 className="display text-[clamp(1.7rem,3.1vw,2.55rem)] font-semibold text-soft text-shadow-deep">
        <LineReveal delay={0.06}>{title}</LineReveal>
      </h2>
      {description ? (
        <Reveal y={24} delay={0.12}>
          <p className="max-w-2xl text-pretty text-[0.98rem] leading-[2.05] text-platinum/62">
            {description}
          </p>
        </Reveal>
      ) : null}
      {meta ? (
        <Reveal y={18} delay={0.16} className="w-full">
          <div className="rule-row mt-1">
            <span />
            <span className="tag !text-platinum/42">
              {meta}
            </span>
          </div>
        </Reveal>
      ) : null}
    </div>
  );
}
