"use client";

import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { COMPLIANCE_RULES } from "@/lib/data/intune";
import { cn } from "@/lib/utils";
import styles from "./intune.module.css";

/** Simplified model of Intune compliance feeding a Conditional Access decision. */
export function AccessCheck() {
  const [met, setMet] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(COMPLIANCE_RULES.map((rule) => [rule.id, rule.id !== "os"]))
  );
  const failing = COMPLIANCE_RULES.filter((rule) => !met[rule.id]);
  const allowed = failing.length === 0;

  return (
    <div className={styles.check}>
      <fieldset className={styles.rules}>
        <legend className={styles.rulesLegend}>Estado do telemóvel</legend>
        {COMPLIANCE_RULES.map((rule) => (
          <label key={rule.id} className={styles.rule}>
            <span>{rule.label}</span>
            <input
              type="checkbox"
              role="switch"
              className={styles.switch}
              checked={met[rule.id]}
              onChange={(event) =>
                setMet((current) => ({ ...current, [rule.id]: event.target.checked }))
              }
            />
          </label>
        ))}
      </fieldset>

      <div className={cn(styles.phone, allowed ? styles.phoneOpen : styles.phoneShut)}>
        <div className={styles.phoneIcon} aria-hidden="true">
          {allowed ? <Mail size={44} strokeWidth={1.5} /> : <Lock size={44} strokeWidth={1.5} />}
        </div>
        <div role="status" className={styles.verdict}>
          <p className={styles.verdictTitle}>{allowed ? "Pode entrar" : "Acesso bloqueado"}</p>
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
