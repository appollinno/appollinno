import { AccountNav } from "@/components/account/AccountNav";
import { PageHeader } from "@/components/ui/PageHeader";

export function AccountShell({
  userName,
  title,
  children,
}: {
  userName?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <PageHeader title="My Account" />
      <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-[14rem_1fr] md:gap-14">
        <div>{userName && <AccountNav userName={userName} />}</div>
        <div className="min-w-0">
          <h2 className="font-display text-3xl tracking-tight-display">{title}</h2>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
