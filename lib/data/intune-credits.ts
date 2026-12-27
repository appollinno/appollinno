export interface VideoCredit {
  title: string;
  author: string;
  license: string;
  licenseUrl?: string;
  source: string;
  /** CC BY requires saying how the original was changed. */
  changes: string;
}

const CC_BY_3 = "https://creativecommons.org/licenses/by/3.0/";
const CHANGES = "Vídeo cortado, comprimido e sem som.";

export const INTUNE_VIDEO_CREDITS: VideoCredit[] = [
  {
    title: "Ocean Moon Glint and City Night Lights in 4K",
    author: "NASA",
    license: "domínio público",
    source:
      "https://commons.wikimedia.org/wiki/File:Ocean_Moon_Glint_and_City_Night_Lights_in_4K.webm",
    changes: CHANGES,
  },
  {
    title: "Gigaset Smartphone Production IV",
    author: "Sounds of Changes",
    license: "CC BY 3.0",
    licenseUrl: CC_BY_3,
    source:
      "https://commons.wikimedia.org/wiki/File:Gigaset_Smartphone_Production_IV_Quality_Inspection.webm",
    changes: CHANGES,
  },
  {
    title: "City Timelapse",
    author: "Free Videos",
    license: "CC BY 3.0",
    licenseUrl: CC_BY_3,
    source: "https://commons.wikimedia.org/wiki/File:City_Timelapse_-_Free_video.webm",
    changes: CHANGES,
  },
];
