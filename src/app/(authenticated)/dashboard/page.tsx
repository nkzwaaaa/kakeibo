import { MonthlySummary } from "@/components/dashboard/monthly-summary";

/** 日本時間で現在の年月を YYYY-MM 形式で返す。 */
function getCurrentYearMonthInJapan() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}`;
}

/** ダッシュボードに今月の収入・支出・収支を表示する。 */
export default function DashboardPage() {
  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-4xl">
      <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" id="page-title">
        ダッシュボード
      </h1>
      <MonthlySummary initialYearMonth={getCurrentYearMonthInJapan()} />
    </section>
  );
}
