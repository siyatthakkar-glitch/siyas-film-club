import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = ["mood", "cravings", "vibes", "genres", "faves"];

export function WardrobeFrame({
  children,
  headerRight,
  onMore,
}: {
  children: ReactNode;
  headerRight?: ReactNode;
  onMore?: () => void;
}) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-3 sm:p-6">
      <div className="crt-bezel w-full max-w-3xl">
        <div className="crt-screen leopard font-pixel">
          <header className="title-bar flex items-center justify-between px-3 py-2 text-base">
            <span className="tracking-widest">As if!</span>
            <div className="flex items-center gap-2">
              {headerRight}
              <span className="bevel-out px-2 py-0.5 text-[0.7rem] tracking-wider">
                film club
              </span>
            </div>
          </header>

          <div className="flex flex-col gap-3 p-3 sm:p-4">{children}</div>

          <nav className="title-bar flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 text-[0.7rem]">
            {NAV_ITEMS.map((item) => (
              <span key={item}>{item}</span>
            ))}
            <button
              type="button"
              onClick={onMore}
              className="bevel-out ml-auto px-2 py-0.5 tracking-wider"
            >
              more
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

export function ScreenPanel({
  title,
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("bevel-in", className)}>
      {title ? (
        <h2 className="title-bar px-2.5 py-1 text-sm">{title}</h2>
      ) : null}
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  );
}
