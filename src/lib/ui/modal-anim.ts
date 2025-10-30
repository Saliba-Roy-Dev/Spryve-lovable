import { Variants } from "framer-motion";

export const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.18, ease: "easeOut" },
  },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

export const dialogVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 22 },
  },
  exit: { opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.12 } },
};
