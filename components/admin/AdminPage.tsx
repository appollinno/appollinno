import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCurrentAdmin } from "@/lib/auth/session";

interface AdminPageProps {
  title: string;
  intro?: string;
  back?: { href: string; label: string };
  action?: React.ReactNode;
  children: () => React.ReactNode | Promise<React.ReactNode>;
}

/** Shared frame for admin pages. `children` only runs for a signed-in admin. */
export function AdminPage(props: AdminPageProps) {
  return (
    <Suspense fallback={<div className="p-10 text-foreground-muted">Loading…</div>}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content({ title, intro, back, action, children }: AdminPageProps) {
  if (!(await getCurrentAdmin())) redirect("/admin/login");

  return (
    <AdminShell>
      {back && (
        <Link href={back.href} className="text-sm text-foreground-muted hover:text-foreground">
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl">{title}</h1>
        {action}
      </div>
      {intro && <p className="mt-1 text-sm text-foreground-muted">{intro}</p>}
      {await children()}
    </AdminShell>
  );
}
