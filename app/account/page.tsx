import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { AccountNav } from "@/components/account/AccountNav";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <Container size="5xl" className="py-page">
      <h1 className="type-section">My Account</h1>
      <div className="mt-10 flex flex-col gap-10 md:flex-row">
        <AccountNav userName={user.name} />
        <Card className="flex-1">
          <h2 className="font-display text-xl">Profile</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-border pb-2">
              <dt className="text-foreground-muted">Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <dt className="text-foreground-muted">Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div className="flex justify-between pb-2">
              <dt className="text-foreground-muted">Member Since</dt>
              <dd>
                {new Date(user.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </Container>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={<div className="px-5 py-page text-center text-foreground-muted">Loading…</div>}
    >
      <AccountContent />
    </Suspense>
  );
}
