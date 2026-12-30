"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthControls } from "@/components/auth-controls";

const navigationItems = [
  { href: "/dashboard", label: "ホーム", icon: "⌂" },
  { href: "/expenses", label: "支出", icon: "↘" },
  { href: "/incomes", label: "収入", icon: "↗" },
  { href: "/categories", label: "カテゴリ", icon: "▦" },
  { href: "/settings", label: "設定", icon: "⚙" },
];

type AuthenticatedShellProps = {
  children: React.ReactNode;
  userLabel: string;
};

export function AuthenticatedShell({ children, userLabel }: AuthenticatedShellProps) {
  const [isNavigationVisible, setIsNavigationVisible] = useState(true);
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-stone-100 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
        <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-controls="primary-navigation"
              aria-expanded={isNavigationVisible}
              aria-label={isNavigationVisible ? "ナビゲーションを隠す" : "ナビゲーションを表示"}
              className="hidden size-10 shrink-0 items-center justify-center rounded-xl text-xl text-stone-700 transition hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-800 md:flex"
              onClick={() => setIsNavigationVisible((visible) => !visible)}
              type="button"
            >
              <span aria-hidden="true">☰</span>
            </button>
            <Link className="truncate text-lg font-bold tracking-tight text-lime-950 sm:text-xl" href="/dashboard">
              Kakeibo
            </Link>
          </div>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <span className="hidden max-w-56 truncate text-sm text-stone-600 sm:block">{userLabel}</span>
            <AuthControls isAuthenticated />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside
          aria-label="メインナビゲーション"
          aria-hidden={!isNavigationVisible}
          className={`hidden shrink-0 overflow-hidden border-r border-stone-200 bg-white transition-[width] duration-200 md:block ${
            isNavigationVisible ? "w-64" : "w-0 border-r-0"
          }`}
          id="primary-navigation"
        >
          {isNavigationVisible && (
            <nav className="sticky top-16 w-64 p-3" aria-label="ページ">
              <ul className="space-y-1">
                {navigationItems.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <li key={item.href}>
                      <Link
                        aria-current={isActive ? "page" : undefined}
                        className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                          isActive
                            ? "bg-lime-50 text-lime-950"
                            : "text-stone-600 hover:bg-stone-100 hover:text-stone-950"
                        }`}
                        href={item.href}
                      >
                        <span aria-hidden="true" className="w-6 shrink-0 text-center text-xl leading-none">
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </aside>

        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 pb-24 pt-7 sm:px-6 sm:pt-10 md:pb-8 lg:px-8">
          {children}
        </main>
      </div>

      <nav
        aria-label="メインナビゲーション"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(28,25,23,0.06)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto flex max-w-6xl items-stretch justify-around">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <li className="min-w-0 flex-1" key={item.href}>
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium transition ${
                    isActive ? "text-lime-900" : "text-stone-500 hover:text-stone-900"
                  }`}
                  href={item.href}
                >
                  <span aria-hidden="true" className="text-lg leading-none">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
