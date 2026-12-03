import { ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { currentUser, ensureAdmin } from "@/lib/auth";

export const metadata = { title: "Entrar" };

export default async function LoginPage() {
  ensureAdmin();
  if (await currentUser()) redirect("/");
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-slate-700 p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-3">
          <ShieldCheck className="size-9 text-brand-600" aria-hidden />
          <div>
            <h1 className="text-lg font-semibold text-ink">ICT Asset Manager</h1>
            <p className="text-xs text-slate-500">Gestão de inventário e atribuições</p>
          </div>
        </div>
        <LoginForm />
        {process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD && (
          <p className="mt-6 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Desenvolvimento: <code>admin@example.org</code> / <code>admin12345</code>
          </p>
        )}
      </div>
    </div>
  );
}
