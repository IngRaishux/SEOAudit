export function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-12">
      <h2 className="text-3xl md:text-4xl font-bold text-base-content">{title}</h2>
      {subtitle && <p className="mt-3 text-lg text-base-content/70">{subtitle}</p>}
    </div>
  );
}
