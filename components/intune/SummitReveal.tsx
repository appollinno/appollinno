"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import styles from "./intune.module.css";

/** Opens the summit footage from a letterbox to full bleed as it scrolls in. */
export function SummitReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const clipPath = useTransform(
    scrollYProgress,
    [0.15, 0.9],
    ["inset(22% 12% 22% 12%)", "inset(0% 0% 0% 0%)"]
  );

  return (
    <div ref={ref} className={styles.summitMedia}>
      <motion.div className={styles.fill} style={reduced ? undefined : { clipPath }}>
        {children}
      </motion.div>
    </div>
  );
}
