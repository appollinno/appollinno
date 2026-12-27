export interface VideoCredit {
  title: string;
  author: string;
  source: string;
}

/**
 * All footage on /intune is NASA material (public domain, see
 * https://www.nasa.gov/nasa-brand-center/images-and-media/). The clips avoid
 * identifiable people and the NASA insignia, whose use is restricted.
 */
export const INTUNE_VIDEO_CREDITS: VideoCredit[] = [
  {
    title: "4K Earth Views Extended Cut",
    author: "NASA/JSC",
    source:
      "https://images.nasa.gov/details/jsc2021m000138_4K_Earth_Views_Extended_Cut_for_Earth_Day_%202021_210422-4KMP4",
  },
  {
    title: "Modular Supercomputing Facility",
    author: "NASA/Ames Research Center",
    source:
      "https://images.nasa.gov/details/ARC-20190821-AAV3214-ModularSupercomputer-BRollResource-NASAWeb",
  },
  {
    title: "Earth at Night",
    author: "NASA/Goddard Space Flight Center",
    source: "https://images.nasa.gov/details/GSFC_20170412_Lights_m12573_EarthAtNight",
  },
];
