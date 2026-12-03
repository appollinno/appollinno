import Link from "next/link";
import { Search, LogOut, Plus } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { requireUser, ensureAdmin } from "@/lib/auth";
import { seedDemoIfEmpty } from "@/lib/demo";
import { logoutAction } from "@/app/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  ensureAdmin();
  const user = await requireUser();
  seedDemoIfEmpty();
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print flex items-center gap-4 border-b border-slate-200 bg-white px-6 py-3">
          <form action="/hardware" className="relative max-w-md flex-1" role="search">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" aria-hidden />
            <input
              name="q"
              type="search"
              aria-label="Pesquisar activos"
              placeholder="Pesquisar por etiqueta, série, pessoa, modelo…"
              className="input pl-9"
            />
          </form>
          <div className="ml-auto flex items-center gap-3">
            {user.role === "admin" && (
              <Link href="/hardware/new" className="btn-primary">
                <Plus className="size-4" aria-hidden /> Novo activo
              </Link>
            )}
            <span className="hidden text-sm text-slate-600 sm:inline">
              {user.name} <span className="text-slate-400">({user.role})</span>
            </span>
            <form action={logoutAction}>
              <button className="btn-secondary" aria-label="Terminar sessão">
                <LogOut className="size-4" aria-hidden />
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
