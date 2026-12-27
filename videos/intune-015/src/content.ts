import { z } from "zod";

export const schema = z.object({
  code: z.string(),
  topic: z.string(),
  title: z.string(),
  subtitle: z.string(),
  items: z
    .array(
      z.object({
        icon: z.enum(["layers", "shield", "lock", "block"]),
        name: z.string(),
        text: z.string(),
        value: z.number(),
        unit: z.string(),
      }),
    )
    .min(3)
    .max(4),
  closing: z.string(),
  source: z.string(),
  author: z.string(),
});

export type Props = z.infer<typeof schema>;

/* Facts checked on Microsoft Learn, December 2026:
   30 days, "Not compliant": /intune/device-security/compliance/overview
   48 digits, no startup PIN: /intune/device-configuration/endpoint-security/encrypt-bitlocker-windows
   3 standard rules, Audit first: /defender-endpoint/attack-surface-reduction-faq
   Conflicts: /intune/device-security/security-baselines/overview */
export const content: Props = {
  code: "INTUNE-015",
  topic: "HARDENING DO WINDOWS",
  title: "4 pontos para fechar o ano seguro",
  subtitle: "Checklist de hardening com Microsoft Intune",
  items: [
    {
      icon: "layers",
      name: "Baseline",
      text: "Testa num grupo piloto e resolve os conflitos antes de alargar.",
      value: 0,
      unit: "conflitos por resolver",
    },
    {
      icon: "shield",
      name: "Compliance",
      text: "Marca dispositivos sem política como Not\u00a0compliant.",
      value: 30,
      unit: "dias para reportar, por defeito",
    },
    {
      icon: "lock",
      name: "BitLocker",
      text: "Ativa em silêncio, sem PIN no arranque, com a recovery key no Entra ID.",
      value: 48,
      unit: "dígitos na recovery password",
    },
    {
      icon: "block",
      name: "Regras ASR",
      text: "Ativa as standard em Block. Testa as outras em Audit primeiro.",
      value: 3,
      unit: "regras standard para começar",
    },
  ],
  closing: "Guarda esta checklist e revê-a com a tua equipa de IT.",
  source: "Fonte: Microsoft Learn, dezembro de 2026",
  author: "Cremildo Manhique | Microsoft Intune Educator",
};
