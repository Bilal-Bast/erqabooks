export function StaticPage({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <>
      <section className="bg-burgundy-800 text-cream">
        <div className="container-page py-16 text-center">
          <h1 className="text-4xl font-semibold md:text-5xl">{title}</h1>
          {lead && <p className="mx-auto mt-4 max-w-2xl text-lg text-gold-200">{lead}</p>}
          <div className="ornament mx-auto mt-6 max-w-xs text-sm">✦</div>
        </div>
      </section>
      <div className="container-page max-w-3xl py-14">{children}</div>
    </>
  );
}
