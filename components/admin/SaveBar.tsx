import { Button } from "@/components/ui/Button";
import type { useAdminSave } from "@/components/admin/use-admin-save";

interface SaveBarProps {
  status: ReturnType<typeof useAdminSave>["status"];
  label: string;
  children?: React.ReactNode;
}

export function SaveBar({ status, label, children }: SaveBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button type="submit" disabled={status.kind === "saving"}>
        {status.kind === "saving" ? "Saving…" : label}
      </Button>
      {children}
      <p
        role="status"
        className={status.kind === "error" ? "text-sm text-danger" : "text-sm text-foreground-muted"}
      >
        {status.kind === "saved" && "Saved. The shop is up to date."}
        {status.kind === "error" && status.message}
      </p>
    </div>
  );
}
