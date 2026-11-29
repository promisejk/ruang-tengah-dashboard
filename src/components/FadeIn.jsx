import { motion } from "motion/react";

// Cards rise in gently when a page opens. `i` staggers them a little.
export default function FadeIn({ i = 0, className = "", children }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
