"use client";

import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { COMPLIANCE_RULES } from "@/lib/data/intune";
import { cn } from "@/lib/utils";

/** Simplified model of Intune compliance feeding a Conditional Access decision. */
export function AccessCheck() {
  const [met, setMet] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(COMPLIANCE_RULES.map((rule) => [rule.id, rule.id !== "os"]))
  );
  const failing = COMPLIANCE_RULES.filter((rule) => !met[rule.id]);
  const allowed = failing.length === 0;

  return (
    <div className="az-check">
      <fieldset className="az-rules">
        <legend className="az-rulesLegend">Estado do telemóvel</legend>
        {COMPLIANCE_RULES.map((rule) => (
          <label key={rule.id} className="az-rule">
            <span>{rule.label}</span>
            <input
              type="checkbox"
              role="switch"
              className="az-switch"
              checked={met[rule.id]}
              onChange={(event) =>
                setMet((current) => ({ ...current, [rule.id]: event.target.checked }))
              }
            />
          </label>
        ))}
      </fieldset>

      <div className={cn("az-phone", allowed ? "az-phoneOpen" : "az-phoneShut")}>
        <div className="az-phoneIcon" aria-hidden="true">
          {allowed ? <Mail size={44} strokeWidth={1.5} /> : <Lock size={44} strokeWidth={1.5} />}
        </div>
        <div role="status" className="az-verdict">
          <p className="az-verdictTitle">{allowed ? "Pode entrar" : "Acesso bloqueado"}</p>
          {allowed ? (
            <p>O dispositivo cumpre todas as regras. O e-mail da empresa abre normalmente.</p>
          ) : (
            <ul>
              {failing.map((rule) => (
                <li key={rule.id}>{rule.fix}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
