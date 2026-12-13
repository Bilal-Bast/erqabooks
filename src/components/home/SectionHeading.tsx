export function SectionHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-gold-200 pb-3">
      <h2 className="relative text-2xl font-semibold text-burgundy-800 md:text-3xl">
        {title}
        <span className="absolute -bottom-[13px] start-0 h-[3px] w-16 bg-gold-500" />
      </h2>
      {children}
    </div>
  );
}
