/**
 * Content for the /intune community page (Comunidade Azure User Group
 * Mozambique). Edit copy and links here; the components only handle layout.
 */

export const COMMUNITY_NAME = "Comunidade Azure User Group Mozambique";

/**
 * Public channels. Only real, verified URLs belong here: entries without an
 * href are not rendered, so nothing on the page can be a dead link.
 */
export const COMMUNITY_CHANNELS: { label: string; href?: string }[] = [
  { label: "YouTube" },
  { label: "LinkedIn" },
  { label: "Meetup" },
];

export const SUMMIT_URL = "https://sessionize.com/intune-summit-para-mozambique/";

export interface ComplianceRule {
  id: string;
  label: string;
  /** Shown when the rule fails: what the person has to do to regain access. */
  fix: string;
}

export const COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: "pin",
    label: "Tem PIN ou biometria",
    fix: "Defina um PIN de bloqueio no telemóvel.",
  },
  {
    id: "encryption",
    label: "Armazenamento encriptado",
    fix: "Ative a encriptação nas definições de segurança.",
  },
  {
    id: "os",
    label: "Sistema atualizado",
    fix: "Instale a versão mínima do sistema exigida pela empresa.",
  },
  {
    id: "integrity",
    label: "Sem root nem jailbreak",
    fix: "Reponha o sistema original do dispositivo.",
  },
];

export interface LifecycleStep {
  title: string;
  body: string;
  linkLabel: string;
  href: string;
}

export const LIFECYCLE: LifecycleStep[] = [
  {
    title: "Inscrever",
    body: "O dispositivo entra na gestão da organização. Com o Windows Autopilot, um portátil novo pode ir direto do fornecedor para as mãos de quem o vai usar.",
    linkLabel: "Guia de inscrição",
    href: "https://learn.microsoft.com/intune/device-enrollment/guide",
  },
  {
    title: "Verificar",
    body: "As políticas de conformidade definem o mínimo aceitável. O Acesso Condicional do Microsoft Entra usa esse resultado para permitir ou bloquear a entrada.",
    linkLabel: "Conformidade de dispositivos",
    href: "https://learn.microsoft.com/intune/device-security/compliance/overview",
  },
  {
    title: "Proteger",
    body: "Num telemóvel pessoal, o Intune pode gerir só as aplicações e os dados de trabalho. As fotografias e as mensagens continuam a ser de quem é dono.",
    linkLabel: "Proteção de aplicações",
    href: "https://learn.microsoft.com/intune/app-management/protection/overview",
  },
  {
    title: "Atualizar",
    body: "O Windows Autopatch trata das atualizações do Windows, das aplicações Microsoft 365, do Edge e do Teams, para que a equipa de TI não ande de máquina em máquina.",
    linkLabel: "Windows Autopatch",
    href: "https://learn.microsoft.com/windows/deployment/windows-autopatch/overview/windows-autopatch-overview",
  },
];
