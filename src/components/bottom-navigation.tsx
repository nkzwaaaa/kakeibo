"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { href: "/dashboard", label: "ホーム", icon: "⌂" },
  { href: "/expenses", label: "支出", icon: "↘" },
  { href: "/income", label: "収入", icon: "↗" },
  { href: "/categories", label: "カテゴリ", icon: "▦" },
  { href: "/settings", label: "設定", icon: "⚙" },
];

export function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="メインナビゲーション"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(28,25,23,0.06)] backdrop-blur sm:bottom-4 sm:left-1/2 sm:right-auto sm:w-[min(calc(100%-3rem),72rem)] sm:-translate-x-1/2 sm:rounded-2xl sm:border sm:px-3 sm:shadow-lg"
    >
      <ul className="mx-auto flex max-w-6xl items-stretch justify-around">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li className="min-w-0 flex-1" key={item.href}>
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium transition sm:min-h-14 sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${
                  isActive ? "text-lime-900" : "text-stone-500 hover:text-stone-900"
                }`}
                href={item.href}
              >
                <span aria-hidden="true" className="text-lg leading-none sm:text-base">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
