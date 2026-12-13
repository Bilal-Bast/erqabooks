import { cn } from "@/lib/format";

const PALETTES = [
  ["#6B1E2E", "#C9A24B"],
  ["#4A1420", "#E8D3A0"],
  ["#2B1A1D", "#C9A24B"],
  ["#7A2639", "#F5ECD2"],
  ["#3B2A20", "#DDBD74"],
  ["#1F3A3A", "#E8D3A0"],
  ["#22304A", "#DDBD74"],
  ["#5A3A1E", "#F5ECD2"],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Shows the uploaded cover, or an elegant generated cover when there is none. */
export function BookCover({
  title,
  author,
  coverUrl,
  className,
  size = "md",
}: {
  title: string;
  author: string;
  coverUrl?: string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  if (coverUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={coverUrl}
        alt={title}
        loading="lazy"
        className={cn("aspect-[2/3] w-full rounded-sm object-cover shadow-md", className)}
      />
    );
  }
  const [bg, fg] = PALETTES[hash(title) % PALETTES.length];
  return (
    <div
      role="img"
      aria-label={title}
      className={cn(
        "relative flex aspect-[2/3] w-full flex-col items-center justify-between overflow-hidden rounded-sm p-[8%] text-center shadow-md",
        className,
      )}
      style={{ backgroundColor: bg, color: fg }}
    >
      <div className="pointer-events-none absolute inset-[5%] rounded-[2px] border" style={{ borderColor: fg, opacity: 0.55 }} />
      <div className="pointer-events-none absolute inset-y-0 start-0 w-[6%] bg-black/20" />
      <span className="mt-[12%] text-[0.6em] tracking-[0.3em] opacity-80">✦ ✦ ✦</span>
      <span
        dir="auto"
        className={cn(
          "font-display leading-snug font-semibold [overflow-wrap:anywhere]",
          size === "sm" ? "text-sm" : size === "lg" ? "text-3xl" : "text-lg",
        )}
      >
        {title}
      </span>
      <span dir="auto" className={cn("mb-[8%] opacity-90", size === "lg" ? "text-base" : "text-[0.7rem]")}>
        {author}
      </span>
    </div>
  );
}
