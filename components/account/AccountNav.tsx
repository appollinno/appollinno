"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/account", label: "Profile" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/saved", label: "Saved Products" },
];

export function AccountNav({ userName }: { userName: string }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    // Hard navigation — see AuthForm.tsx for why.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/";
  }

  return (
    <aside>
      <p className="font-display text-xl">Hi, {userName.split(" ")[0]}</p>
      <nav
        aria-label="Account"
        className="mt-4 flex flex-wrap gap-x-6 md:flex-col md:border-t md:border-border"
      >
        {LINKS.map((link) => {
          const current = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center underline-offset-4 md:border-b md:border-border",
                current
                  ? "font-semibold text-foreground underline"
                  : "text-foreground-muted hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-11 text-left text-foreground-muted hover:text-foreground"
        >
          Sign Out
        </button>
      </nav>
    </aside>
  );
}
