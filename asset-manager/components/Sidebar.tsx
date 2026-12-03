"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Laptop, Users, MapPin, Boxes, Tags, History, FileSpreadsheet, ShieldCheck,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Painel", icon: LayoutDashboard },
  { href: "/hardware", label: "Activos", icon: Laptop },
  { href: "/people", label: "Pessoas", icon: Users },
  { href: "/locations", label: "Localizações", icon: MapPin },
  { href: "/models", label: "Modelos", icon: Boxes },
  { href: "/status-labels", label: "Estados", icon: Tags },
  { href: "/activity", label: "Histórico", icon: History },
  { href: "/import", label: "Importar Excel", icon: FileSpreadsheet },
];

const QUICK = [
  { href: "/hardware?view=deployed", label: "Atribuídos" },
  { href: "/hardware?view=ready", label: "Prontos a atribuir" },
  { href: "/hardware?view=pending", label: "Pendentes" },
  { href: "/hardware?view=undeployable", label: "Não utilizáveis" },
  { href: "/hardware?view=archived", label: "Arquivados" },
  { href: "/hardware?view=replacement", label: "Para substituição" },
  { href: "/hardware?view=noacn", label: "Sem ACN assinado" },
];

export function Sidebar() {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <aside className="no-print flex w-60 shrink-0 flex-col bg-slate-900 text-slate-300">
      <Link href="/" className="flex items-center gap-2 px-5 py-5 text-white">
        <ShieldCheck className="size-6 text-sky-400" aria-hidden />
        <span className="text-base font-semibold leading-tight">
          ICT Asset<br />
          <span className="text-xs font-normal text-slate-400">Manager</span>
        </span>
      </Link>
      <nav aria-label="Principal" className="flex-1 space-y-0.5 px-3">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
              active(href) ? "bg-slate-800 text-white" : "hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        ))}
        <p className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Vistas rápidas
        </p>
        {QUICK.map(({ href, label }) => (
          <Link key={href} href={href} className="block rounded-lg px-3 py-1.5 text-sm hover:bg-slate-800/60 hover:text-white">
            {label}
          </Link>
        ))}
      </nav>
      <p className="px-5 py-4 text-[11px] text-slate-500">Inventário ICT · v0.1</p>
    </aside>
  );
}
