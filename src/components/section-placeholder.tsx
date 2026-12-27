type SectionPlaceholderProps = {
  title: string;
};

export function SectionPlaceholder({ title }: SectionPlaceholderProps) {
  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-4xl">
      <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" id="page-title">
        {title}
      </h1>
      <div className="mt-7 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:mt-9 sm:p-8">
        <p className="text-stone-600">{title}の機能は準備中です。</p>
      </div>
    </section>
  );
}
