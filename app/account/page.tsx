import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { AccountShell } from "@/components/account/AccountShell";

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rows = [
    { term: "Name", detail: user.name },
    { term: "Email", detail: user.email },
    {
      term: "Member Since",
      detail: new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
    },
  ];

  return (
    <AccountShell userName={user.name} title="Profile">
      <dl className="border-t border-border">
        {rows.map((row) => (
          <div key={row.term} className="flex justify-between gap-6 border-b border-border py-4">
            <dt className="text-foreground-muted">{row.term}</dt>
            <dd className="min-w-0 break-words text-right font-medium">{row.detail}</dd>
          </div>
        ))}
      </dl>
    </AccountShell>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={<div className="px-5 py-28 text-center text-foreground-muted">Loading…</div>}
    >
      <AccountContent />
    </Suspense>
  );
}
