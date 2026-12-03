"use client";

import { useActionState, useState } from "react";
import { uploadWorkbookAction, runImportAction, type ImportState } from "@/app/actions";

export function ImportWizard() {
  const [uploaded, upload, uploading] = useActionState(uploadWorkbookAction, undefined);
  const [result, run, running] = useActionState(runImportAction, undefined);
  // The latest response from either action drives the UI.
  const state: ImportState = result?.summary || result?.error ? { ...uploaded, ...result } : uploaded;
  const sheets = state?.sheets ?? uploaded?.sheets;
  const uploadId = result && "uploadId" in result ? result.uploadId : uploaded?.uploadId;
  const recognised = sheets?.filter((s) => s.recognised) ?? [];
  const [sheet, setSheet] = useState<string>("");
  const chosen = sheet || state?.summary?.sheet || recognised.at(-1)?.name || "";
  const s = result?.summary;

  return (
    <div className="space-y-6">
      <form action={upload} className="card flex flex-wrap items-end gap-4 p-5">
        <div className="flex-1">
          <label htmlFor="file" className="label">1. Ficheiro de inventário (.xlsx)</label>
          <input id="file" name="file" type="file" accept=".xlsx" required className="input" />
        </div>
        <button disabled={uploading} className="btn-primary">{uploading ? "A ler…" : "Carregar"}</button>
        {uploaded?.error && <p role="alert" className="w-full text-sm text-red-600">{uploaded.error}</p>}
      </form>

      {sheets && uploadId && (
        <form action={run} className="card space-y-4 p-5">
          <input type="hidden" name="uploadId" value={uploadId} />
          <input type="hidden" name="fileName" value={uploaded?.fileName ?? ""} />
          {/* React resets forms after an action; keep the chosen sheet in state, not in the select's DOM value. */}
          <input type="hidden" name="sheet" value={chosen} />
          <div>
            <label htmlFor="sheet" className="label">2. Folha a importar ({uploaded?.fileName})</label>
            <select id="sheet" value={chosen} onChange={(e) => setSheet(e.target.value)} className="input max-w-xl">
              {sheets.map((sh) => (
                <option key={sh.name} value={sh.name} disabled={!sh.recognised}>
                  {sh.name} — {sh.recognised ? `${sh.rows} linhas, ${sh.fields} colunas reconhecidas` : "formato não reconhecido"}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Sugestão: importe a folha mensal mais recente. Os activos são identificados pelo nº de série, depois pela etiqueta
              e pelo nº ERP, por isso importar o mês seguinte actualiza estados e custodiantes e regista as mudanças no histórico.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button name="mode" value="preview" disabled={running} className="btn-secondary">3. Pré-visualizar (sem gravar)</button>
            <button name="mode" value="commit" disabled={running || !s?.dryRun || s.sheet !== chosen} className="btn-success">
              4. Importar
            </button>
          </div>
          {result?.error && <p role="alert" className="text-sm text-red-600">{result.error}</p>}
        </form>
      )}

      {s && (
        <section className="card p-5">
          <h2 className="mb-1 font-semibold text-ink">
            {s.dryRun ? "Pré-visualização" : "Importação concluída"} — folha “{s.sheet}”
          </h2>
          <p className="mb-4 text-sm text-slate-500">
            Cabeçalho na linha {s.headerRow}; campos reconhecidos: {s.mappedFields.join(", ")}
          </p>
          <div className="mb-4 grid gap-3 sm:grid-cols-5">
            {[
              ["Novos", s.created, "text-emerald-700"],
              ["Actualizados", s.updated, "text-sky-700"],
              ["Sem alterações", s.unchanged, "text-slate-700"],
              ["Ignorados", s.skipped, "text-amber-700"],
              ["Pessoas novas", s.peopleCreated, "text-violet-700"],
            ].map(([label, n, cls]) => (
              <div key={label as string} className="rounded-lg bg-slate-50 p-3">
                <p className={`text-2xl font-semibold tabular-nums ${cls}`}>{n}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
          {s.warnings.length > 0 && (
            <ul className="mb-4 list-disc rounded-lg bg-amber-50 p-3 pl-8 text-sm text-amber-800">
              {s.warnings.slice(0, 10).map((w) => <li key={w}>{w}</li>)}
              {s.warnings.length > 10 && <li>… e mais {s.warnings.length - 10}</li>}
            </ul>
          )}
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Acção</th><th>Etiqueta</th><th>Série</th><th>Descrição</th><th>Estado</th><th>Pessoa</th><th>Local</th></tr></thead>
              <tbody>
                {s.preview.map((r, i) => (
                  <tr key={i}>
                    <td>{{ create: "Novo", update: "Actualizar", unchanged: "=", skip: "Ignorar" }[r.action]}</td>
                    <td className="font-mono text-xs">{r.tag ?? "—"}</td>
                    <td className="font-mono text-xs">{r.serial ?? "—"}</td>
                    <td>{r.name}</td>
                    <td>{r.status}</td>
                    <td>{r.person ?? "—"}</td>
                    <td>{r.location ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-500">Primeiras {s.preview.length} linhas.</p>
          </div>
        </section>
      )}
    </div>
  );
}
